import { User, ROLES } from "../../src/modules/users/index.js";
import { hashPassword } from "../../src/modules/auth/index.js";

// Made-up people for local testing. Everyone shares one password.
export const SEED_PASSWORD = "Password123!";

const seedUsers = [
  { name: "Saif Ullah", email: "saif@gmail.com", role: ROLES.ASSOCIATE },
  { name: "Sara Malik", email: "sara@gmail.com", role: ROLES.ASSOCIATE },
  { name: "Hina Qureshi", email: "hina@gmail.com", role: ROLES.LEAD },
];

export async function createSeedUsers() {
  const passwordHash = await hashPassword(SEED_PASSWORD);
  const users = seedUsers.map((user) => ({ ...user, passwordHash }));
  return User.insertMany(users);
}
