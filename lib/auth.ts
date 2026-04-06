import { compare } from "bcryptjs";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { getServerSession, type NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ensureUserPreferences } from "@/lib/data";
import { getAuthSecret } from "@/lib/env";
import { prisma } from "@/lib/prisma";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma as never),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  secret: getAuthSecret(),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email.toLowerCase() },
        });

        if (!user) {
          return null;
        }

        const isValid = await compare(parsed.data.password, user.passwordHash);
        if (!isValid) {
          return null;
        }

        await ensureUserPreferences(user.id);

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        return token;
      }

      const userId = String(token.id ?? token.sub ?? "");
      if (!userId) {
        return token;
      }

      const existingUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true },
      });

      if (!existingUser) {
        return {};
      }

      token.id = userId;
      return token;
    },
    async session({ session, token }) {
      if (!session.user) {
        return session;
      }

      const userId = String(token.id ?? token.sub ?? "");
      if (!userId) {
        return {
          ...session,
          user: undefined,
        };
      }

      session.user.id = userId;
      return session;
    },
  },
};

export async function auth() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return session;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
    },
  });

  if (!user) {
    return null;
  }

  if (session.user) {
    session.user.id = user.id;
    session.user.email = user.email;
    session.user.name = user.name;
    session.user.image = user.image;
  }

  return session;
}

export async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  return session.user;
}
