import { getBearerToken, getFirebaseAdmin } from "../lib/firebaseAdmin.js";

const MAX_SLACK_BLOCK_LENGTH = 2800;

function respond(res, status, body) {
  return res.status(status).json(body);
}

function safeText(value, maxLength = 1000) {
  return typeof value === "string"
    ? value.replace(/\u0000/g, "").trim().slice(0, maxLength)
    : "";
}

function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

function escapeSlackFallback(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function buildRecap(archive) {
  const isFrench = archive.language === "fr";
  const labels = isFrench
    ? {
        title: "Groupe d'étude — Récapitulatif de séance",
        date: "Date",
        class: "Classe",
        leader: "Chef",
        participants: "Participants",
        summary: "Résumé",
        goals: "Objectifs",
        concerns: "Préoccupations de la classe",
        files: "Fichiers et liens partagés",
        unspecified: "Non précisé",
        noSummary: "Aucun résumé",
        noGoal: "Objectif sans titre",
        inClass: "disponible dans l'archive de la classe",
      }
    : {
        title: "Study Group — Session recap",
        date: "Date",
        class: "Class",
        leader: "Leader",
        participants: "Participants",
        summary: "Summary",
        goals: "Goals",
        concerns: "Class concerns",
        files: "Shared files and links",
        unspecified: "Not specified",
        noSummary: "No summary",
        noGoal: "Untitled goal",
        inClass: "available in the class archive",
      };
  const objectives = Array.isArray(archive.objectives) ? archive.objectives : [];
  const concerns = Array.isArray(archive.concerns) ? archive.concerns : [];
  const files = Array.isArray(archive.files) ? archive.files : [];
  const participants = Array.isArray(archive.participants)
    ? archive.participants
    : [];
  const lines = [
    labels.title,
    `${labels.date}: ${safeText(archive.dateStr, 100) || labels.unspecified}`,
    `${labels.class}: ${safeText(archive.jour, 40)} • ${safeText(archive.horaireLabel, 40)}`,
    `${labels.leader}: ${safeText(archive.leader, 100) || labels.unspecified}`,
    `${labels.participants}: ${participants.map((name) => safeText(name, 100)).filter(Boolean).join(", ") || labels.unspecified}`,
    `${labels.summary}: ${safeText(archive.autoGlobalSummary, 1000) || labels.noSummary}`,
    `${isFrench ? "Lieu" : "Location"}: ${safeText(archive.location, 200) || labels.unspecified}`,
    "",
    `${labels.goals}:`,
    ...objectives.map((objective) => {
      const marker = objective?.validated ? "[x]" : "[ ]";
      const title = safeText(objective?.title, 300) || labels.noGoal;
      const summary = safeText(objective?.summary, 500);
      return `- ${marker} ${title}${summary ? ` — ${summary}` : ""}`;
    }),
    "",
    `${labels.concerns}:`,
    ...concerns.map((concern) => {
      const author = safeText(concern?.author, 100);
      const text = safeText(concern?.text, 500);
      return `- ${author ? `${author}: ` : ""}${text}`;
    }),
    "",
    `${labels.files}:`,
    ...files.map((file) => {
      const title = safeText(file?.title, 200) || "Shared file";
      const url = safeText(file?.url, 1000);
      return `- ${title}${url ? ` — ${url}` : ` (${labels.inClass})`}`;
    }),
  ];
  return lines.join("\n").slice(0, 12000);
}

function chunkText(text) {
  const chunks = [];
  let current = "";
  for (const line of text.split("\n")) {
    const addition = `${current ? "\n" : ""}${line}`;
    if (current.length + addition.length > MAX_SLACK_BLOCK_LENGTH) {
      if (current) chunks.push(current);
      current = line.slice(0, MAX_SLACK_BLOCK_LENGTH);
    } else {
      current += addition;
    }
  }
  if (current) chunks.push(current);
  return chunks.map((chunk) => ({
    type: "section",
    text: { type: "plain_text", text: chunk },
  }));
}

function validSlackWebhook(value) {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      ["hooks.slack.com", "hooks.slack-gov.com"].includes(url.hostname)
    );
  } catch {
    return false;
  }
}

async function postSlack(webhookUrl, archive) {
  const recap = buildRecap(archive);
  const blocks = chunkText(recap);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: escapeSlackFallback(recap.slice(0, 4000)),
        blocks,
      }),
      signal: controller.signal,
    });
    const responseText = await response.text();
    if (!response.ok || responseText.trim() !== "ok") {
      throw new Error("slack_delivery_failed");
    }
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "method_not_allowed" });
  }

  const token = getBearerToken(req);
  if (!token) return respond(res, 401, { error: "unauthorized" });

  let db;
  let FieldValue;
  try {
    const services = getFirebaseAdmin();
    const user = await services.auth.verifyIdToken(token);
    if (user.email_verified !== true || !user.email) {
      return respond(res, 403, { error: "verified_email_required" });
    }
    db = services.db;
    FieldValue = services.FieldValue;

    const archiveId = req.body?.archiveId;
    if (
      typeof archiveId !== "string" ||
      !/^[A-Za-z0-9_-]{1,150}$/.test(archiveId)
    ) {
      return respond(res, 400, { error: "invalid_archive_id" });
    }

    const email = normalizeEmail(user.email);
    const bindingSnapshot = await db
      .collection("user_bindings")
      .doc(user.uid)
      .get();
    if (!bindingSnapshot.exists) {
      return respond(res, 403, { error: "not_authorized" });
    }
    const binding = bindingSnapshot.data();
    if (
      normalizeEmail(binding.email) !== email ||
      typeof binding.profileId !== "string"
    ) {
      return respond(res, 403, { error: "not_authorized" });
    }
    const approvalSnapshot = await db
      .collection("student_email_allowlist")
      .doc(email)
      .get();
    if (
      !approvalSnapshot.exists ||
      normalizeEmail(approvalSnapshot.data().email) !== email ||
      approvalSnapshot.data().profileId !== binding.profileId
    ) {
      return respond(res, 403, { error: "not_authorized" });
    }

    const archiveRef = db.collection("sessions_archives").doc(archiveId);
    const archiveSnapshot = await archiveRef.get();
    if (!archiveSnapshot.exists) {
      return respond(res, 404, { error: "archive_not_found" });
    }
    const archive = archiveSnapshot.data();
    if (typeof archive.roomId !== "string" || !archive.roomId) {
      return respond(res, 400, { error: "invalid_archive" });
    }
    const roomSnapshot = await db
      .collection("study_rooms")
      .doc(archive.roomId)
      .get();
    if (!roomSnapshot.exists) {
      return respond(res, 404, { error: "archive_room_not_found" });
    }
    const room = roomSnapshot.data();
    const profileSnapshot = await db
      .collection("etudiants")
      .doc(binding.profileId)
      .get();
    const profileName = profileSnapshot.exists
      ? safeText(profileSnapshot.data().nom, 100)
      : "";
    const isManager =
      binding.isAdmin === true ||
      binding.profileId === room.leaderProfileId ||
      binding.profileId === room.deputyProfileId ||
      profileName === room.leader ||
      profileName === room.deputy;
    if (
      !isManager ||
      archive.roomId !== roomSnapshot.id ||
      archive.jour !== room.jour ||
      archive.slotId !== room.slotId
    ) {
      return respond(res, 403, { error: "not_authorized" });
    }
    if (archive.slackStatus === "sent") {
      return respond(res, 200, { status: "sent", alreadySent: true });
    }
    if (!["pending", "failed"].includes(archive.slackStatus)) {
      return respond(res, 409, { error: "recap_not_queued" });
    }

    const archiveStatusRef = archiveRef;
    const webhookUrl = process.env.SLACK_WEBHOOK_URL || "";
    if (!validSlackWebhook(webhookUrl)) {
      await archiveStatusRef.update({
        slackStatus: "failed",
        slackErrorCode: "slack_not_configured",
      });
      return respond(res, 503, { error: "slack_not_configured" });
    }

    const deliveryRef = db.collection("slack_deliveries").doc(archiveId);
    const claim = await db.runTransaction(async (transaction) => {
      const deliverySnapshot = await transaction.get(deliveryRef);
      if (deliverySnapshot.exists) {
        const delivery = deliverySnapshot.data();
        if (delivery.status === "sent") return "sent";
        const lastAttempt = delivery.updatedAt?.toMillis?.() || 0;
        if (
          delivery.status === "sending" &&
          Date.now() - lastAttempt < 5 * 60 * 1000
        ) {
          return "sending";
        }
      }
      transaction.set(deliveryRef, {
        status: "sending",
        updatedAt: FieldValue.serverTimestamp(),
        requestedBy: user.uid,
      });
      transaction.update(archiveRef, {
        slackStatus: "pending",
        slackErrorCode: FieldValue.delete(),
      });
      return "claimed";
    });
    if (claim === "sent") {
      await archiveRef.update({ slackStatus: "sent" });
      return respond(res, 200, { status: "sent", alreadySent: true });
    }
    if (claim === "sending") {
      return respond(res, 409, { error: "delivery_in_progress" });
    }

    try {
      await postSlack(webhookUrl, archive);
      await db.runTransaction(async (transaction) => {
        transaction.update(deliveryRef, {
          status: "sent",
          updatedAt: FieldValue.serverTimestamp(),
        });
        transaction.update(archiveRef, {
          slackStatus: "sent",
          slackSentAt: FieldValue.serverTimestamp(),
          slackErrorCode: FieldValue.delete(),
        });
      });
      return respond(res, 200, { status: "sent" });
    } catch {
      await db.runTransaction(async (transaction) => {
        transaction.set(
          deliveryRef,
          {
            status: "failed",
            updatedAt: FieldValue.serverTimestamp(),
          },
          { merge: true },
        );
        transaction.update(archiveRef, {
          slackStatus: "failed",
          slackErrorCode: "slack_delivery_failed",
        });
      });
      return respond(res, 502, { error: "slack_delivery_failed" });
    }
  } catch (error) {
    if (error.code?.startsWith("auth/")) {
      return respond(res, 401, { error: "unauthorized" });
    }
    if (error.message === "firebase_service_account_missing") {
      return respond(res, 503, { error: "signup_service_not_configured" });
    }
    if (error.message === "firebase_service_account_invalid") {
      return respond(res, 503, { error: "signup_service_not_configured" });
    }
    return respond(res, 500, { error: "slack_recap_failed" });
  }
}
