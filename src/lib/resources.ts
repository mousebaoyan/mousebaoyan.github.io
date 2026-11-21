import { getCollection } from "astro:content";

export const getPublishedResources = () => getCollection("resources", ({ data }) => !data.draft);
