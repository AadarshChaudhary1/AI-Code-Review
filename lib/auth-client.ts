import { polarClient } from "@polar-sh/better-auth";
import {createAuthClient} from "better-auth/react";
export const {signIn,signOut,useSession,signUp,customer,checkout}=createAuthClient({
    baseURL: typeof window !== "undefined" ? window.location.origin : (process.env.BETTER_AUTH_URL || "http://localhost:3000"),
    plugins:[polarClient()]
})