import { createFileRoute, redirect } from "@tanstack/react-router";
export const Route = createFileRoute("/about")({
  beforeLoad: () => {
    throw redirect({ to: "/le-couloir-vert", statusCode: 301 });
  },
});
