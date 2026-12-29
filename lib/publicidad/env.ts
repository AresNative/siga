import "server-only";
import { z } from "zod";

const schema = z.object({
  META_APP_ID: z.string().min(1),
  META_APP_SECRET: z.string().min(1),
  META_LOGIN_CONFIG_ID: z.string().min(1),
  META_GRAPH_VERSION: z.string().default("v23.0"),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
});

export const metaEnv = () => schema.parse(process.env);
