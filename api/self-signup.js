import { createHash } from "node:crypto";
import { getBearerToken, getFirebaseAdmin } from "../lib/firebaseAdmin.js";

const validDays = new Set([
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
]);
const validSlots = new Set([1, 2, 3, 4, 5, 6]);

function normalizeName(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .replace(/\s+/g, " ")
    .toLocaleLowerCase("fr");
}

function respond(res, status, body) {
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return respond(res, 405, { error: "method_not_allowed" });
  }

  const token = getBearerToken(req);
  if (!token) return respond(res, 401, { error: "unauthorized" });

  try {
    const { auth, db, FieldValue } = getFirebaseAdmin();
    const user = await auth.verifyIdToken(token);
    if (user.email_verified !== true || !user.email) {
      return respond(res, 403, { error: "verified_email_required" });
    }

    const name =
      typeof req.body?.name === "string" ? req.body.name.trim() : "";
    const jours = req.body?.jours;
    const heures = req.body?.heures;
    if (
      name.length < 2 ||
      name.length > 80 ||
      name.includes("/") ||
      !Array.isArray(jours) ||
      jours.length === 0 ||
      jours.length > validDays.size ||
      !jours.every((day) => validDays.has(day)) ||
      new Set(jours).size !== jours.length ||
      !Array.isArray(heures) ||
      heures.length === 0 ||
      heures.length > validSlots.size ||
      !heures.every((slot) => validSlots.has(slot)) ||
      new Set(heures).size !== heures.length
    ) {
      return respond(res, 400, { error: "invalid_profile" });
    }

    const email = user.email.trim().toLowerCase();
    const profileId = user.uid;
    const normalizedName = normalizeName(name);
    const nameIndexId = createHash("sha256")
      .update(normalizedName)
      .digest("hex");
    const profileRef = db.collection("etudiants").doc(profileId);
    const emailRef = db.collection("student_email_allowlist").doc(email);
    const bindingRef = db.collection("user_bindings").doc(user.uid);
    const nameRef = db.collection("student_name_registry").doc(nameIndexId);

    const existingProfiles = await db.collection("etudiants").get();
    if (
      existingProfiles.docs.some(
        (profile) =>
          profile.id !== profileId &&
          normalizeName(String(profile.data().nom || "")) === normalizedName,
      )
    ) {
      return respond(res, 409, { error: "name_already_in_use" });
    }

    await db.runTransaction(async (transaction) => {
      const [profile, approval, binding, nameIndex] = await Promise.all([
        transaction.get(profileRef),
        transaction.get(emailRef),
        transaction.get(bindingRef),
        transaction.get(nameRef),
      ]);
      if (profile.exists || approval.exists || binding.exists) {
        throw new Error("account_already_registered");
      }
      if (nameIndex.exists) {
        throw new Error("name_already_in_use");
      }

      transaction.create(profileRef, {
        nom: name,
        role: "etudiant",
        jours,
        heures,
      });
      transaction.create(emailRef, { email, profileId });
      transaction.create(bindingRef, {
        email,
        profileId,
        isAdmin: false,
      });
      transaction.create(nameRef, {
        profileId,
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    return respond(res, 201, { profileId });
  } catch (error) {
    const code = error.message || "signup_failed";
    if (error.code?.startsWith("auth/")) {
      return respond(res, 401, { error: "unauthorized" });
    }
    if (code === "name_already_in_use") {
      return respond(res, 409, { error: code });
    }
    if (code === "account_already_registered") {
      return respond(res, 409, { error: code });
    }
    if (
      code === "firebase_service_account_missing" ||
      code === "firebase_service_account_invalid"
    ) {
      return respond(res, 503, { error: "signup_service_not_configured" });
    }
    return respond(res, 500, { error: "signup_failed" });
  }
}
