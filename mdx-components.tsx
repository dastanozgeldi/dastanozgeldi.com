import type { MDXComponents } from "mdx/types";
import { BlogImage } from "@/components/blog-image";

const components: MDXComponents = {
  img: BlogImage,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
