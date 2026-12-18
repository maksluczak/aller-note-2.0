const { z } = require("zod");
const { SYMPTOMS } = require("../models/Note");
const { isValidDate } = require("../utils/dates");

z.config({
    customError: (issue) => (issue.input === undefined ? "validation.required" : "validation.invalid")
});

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "validation.invalid");
const username = z.string().trim().min(3, "validation.username_length").max(30, "validation.username_length");
const password = z.string().min(8, "validation.password_length").max(72, "validation.password_length");
const email = z.string().trim().toLowerCase().pipe(z.email("validation.email"));
const symptomLevel = z.number().int("validation.symptom_level").min(0, "validation.symptom_level").max(5, "validation.symptom_level");
const name = z.string().trim().min(2, "validation.name_length").max(40, "validation.name_length");

// Auth
exports.registerSchema = z.object({ username, email, password });

exports.loginSchema = z.object({
    email,
    password: z.string().min(1)
});

// User
exports.updateMeSchema = z.object({
    username: username.optional(),
    locationId: objectId.optional()
});

exports.changePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword: password
});

exports.deleteMeSchema = z.object({
    password: z.string().min(1)
});

// Note
exports.noteDateSchema = z.object({
    date: z.string().refine(isValidDate, "validation.date")
});

exports.monthSchema = z.object({
    month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "validation.month")
});

exports.noteSchema = z.object({
    ...Object.fromEntries(SYMPTOMS.map((symptom) => [symptom, symptomLevel.default(0)])),
    freeNote: z.string().trim().max(500, "validation.note_length").default("")
});

exports.idSchema = z.object({ id: objectId });

exports.locationSchema = z.object({
    name,
    nameLocative: name,
    latitude: z.number().min(-90, "validation.latitude").max(90, "validation.latitude"),
    longitude: z.number().min(-180, "validation.longitude").max(180, "validation.longitude")
});

exports.usersQuerySchema = z.object({
    search: z.string().trim().max(50).default(""),
    page: z.coerce.number().int().min(1).default(1)
});

exports.roleSchema = z.object({
    role: z.enum(["user", "admin"], "validation.role")
});
