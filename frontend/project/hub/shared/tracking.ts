import { HUB_EVENTS, SKILL_PAGE_EVENTS } from "#common/hub-events.ts";
import { track } from "#common/track.ts";
import type { Route } from "./route.ts";

export const HUB_PROJECT = "hub";

export { HUB_EVENTS };

export type HubEvent = (typeof HUB_EVENTS)[number];

export const resolveHubPageEvent = (route: Route): HubEvent | null => {
  if (route.name === "home") {
    return "home_page_load";
  }
  if (route.name === "products") {
    return "products_page_load";
  }
  if (route.name === "skills") {
    return "skills_page_load";
  }
  if (route.name === "skill-detail") {
    return SKILL_PAGE_EVENTS[route.skill.slug];
  }
  if (route.name === "articles") {
    return "articles_page_load";
  }
  if (route.name === "about") {
    return "about_page_load";
  }
  return null;
};

export const trackHubEvent = (event: HubEvent) =>
  track({ event, project: HUB_PROJECT });
