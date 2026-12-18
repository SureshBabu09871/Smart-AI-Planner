export { default } from "next-auth/middleware";

export const config = { matcher: ["/create-trip/:path*", "/dashboard/:path*", "/profile/:path*", "/trips/:path*"] };
