import { z } from "zod";

const emailSchema = z
  .string({
    error: (iss) =>
      iss.input === undefined
        ? { message: "email is required" }
        : { message: "email must be a string" },
  })
  .trim()
  .toLowerCase()
  .max(254, { message: "email is too long" })
  .pipe(z.email({ message: "Invalid email address" }));


const registerSchema = z.object({
  username: z
    .string({
      error: (iss) =>
        iss.input === undefined
          ? { message: "username is required" }
          : { message: "username must be a string" },
    })
    .trim()
    .min(3, { message: "username must be at least 3 characters" })
    .max(30, { message: "username must be at most 30 characters" }),

  email: emailSchema,

  password: z
    .string({
      error: (iss) =>
        iss.input === undefined
          ? { message: "password is required" }
          : { message: "password must be a string" },
    })
    .min(8, { message: "password must be at least 8 characters" })
    .max(128, { message: "password must be at most 128 characters" })
    .regex(/[a-z]/, { message: "password must contain a lowercase letter" })
    .regex(/[A-Z]/, { message: "password must contain an uppercase letter" })
    .regex(/[0-9]/, { message: "password must contain a number" }),
});


const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({
      error: (iss) =>
        iss.input === undefined
          ? { message: "password is required" }
          : { message: "password must be a string" },
    })
    .min(1, { message: "password is required" })
    .max(128, { message: "password must be at most 128 characters" }),
});

export { registerSchema, loginSchema };
