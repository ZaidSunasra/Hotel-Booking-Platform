import bcrypt from "bcryptjs"
import { prisma } from "../lib/prisma.js"
import type { Signup} from "./auth.validation.js"

export const findExistingEmail = async (email : string) : Promise<any> => {
    const user = await prisma.users.findUnique({
        where: {
            email: email
        }
    })
    return user
}

export const hashPassword = async (password: string): Promise<string> => {
    const hashPassword = await bcrypt.hash(password, 10);
    return hashPassword;
}

export const comparePassword = async (password: string, hashPassword: string): Promise<boolean> => {
    const compare = await bcrypt.compare(password, hashPassword);
    return compare;
}

export const addUser = async ({name, email, password, role, phone, } : Signup) : Promise<any> => {
    const user = await prisma.users.create({
        data: {
            name : name,
            email: email,
            role: role ?? "customer",
            phone : phone ?? null,
            password : password
        }
    })
    return user
}