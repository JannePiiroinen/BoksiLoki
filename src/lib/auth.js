import GoogleProvider from "next-auth/providers/google";
import * as callbacks from "./authCallbacks.js";

export const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login", error: "/login" },
  callbacks: { signIn: callbacks.signIn, jwt: callbacks.jwt, session: callbacks.session },
};
