import eventConference from "@/assets/event-conference.png";
import eventHackathon from "@/assets/event-hackathon.png";
import eventWebinar from "@/assets/event-webinar.png";
import eventPitch from "@/assets/event-pitch.jpg";
import eventEco from "@/assets/event-eco.jpg";
import eventFood from "@/assets/event-food.jpg";

/**
 * Returns a contextual banner image URL for an event based on its title + type.
 * Falls back to conference image for unknown events.
 */
export const getEventImage = (title: string = "", type: string = ""): string => {
  const t = `${title} ${type}`.toLowerCase();

  if (/(pitch|demo day|investor|funding|vc)/.test(t)) return eventPitch;
  if (/(hack|build|sprint|jam)/.test(t)) return eventHackathon;
  if (/(webinar|masterclass|workshop|bootcamp|class|course)/.test(t)) return eventWebinar;
  if (/(climate|sustain|green|carbon|eco|earth)/.test(t)) return eventEco;
  if (/(food|cuisine|culinary|restaurant)/.test(t)) return eventFood;
  if (/(conference|summit|forum|expo|congress|networking|mixer|meetup)/.test(t)) return eventConference;

  return eventConference;
};
