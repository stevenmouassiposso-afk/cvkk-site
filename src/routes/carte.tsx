import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/carte")({
  beforeLoad: () => {
    throw redirect({ to: "/territoires", statusCode: 301 });
  },
});
