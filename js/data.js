// Starter content for Mission 03. Replace placeholders only after the organiser confirms the details.
// Keep passport numbers, booking references, private phone numbers and other sensitive data out of this public site.

export const tasks = [
  {
    id: "confirm-mission-brief",
    group: "Mission Direction",
    title: "Confirm the mission purpose and outcomes",
    description: "Agree the priorities for Mission 03 and define what the team should accomplish.",
    owner: "Mission leadership"
  },
  {
    id: "confirm-delegation",
    group: "People & Roles",
    title: "Complete the delegation and role list",
    description: "Verify the participating members and identify a point person for each work area.",
    owner: "Secretariat"
  },
  {
    id: "confirm-programme",
    group: "Programme",
    title: "Prepare the four-day programme",
    description: "Arrange the sessions, transitions and intended outcomes for each mission day.",
    owner: "Programme team"
  },
  {
    id: "confirm-venue",
    group: "Venue & Equipment",
    title: "Confirm venues and session requirements",
    description: "Check room access, capacity, layout, presentation equipment and connectivity.",
    owner: "Host liaison"
  },
  {
    id: "confirm-flights",
    group: "Travel",
    title: "Collect and verify flight itineraries",
    description: "Gather confirmed arrival and departure information to plan transfer arrangements.",
    owner: "Travel coordinator"
  },
  {
    id: "confirm-stay",
    group: "Accommodation",
    title: "Review accommodation and room plans",
    description: "Compare location, availability, room capacity, booking conditions and total cost.",
    owner: "Accommodation lead"
  },
  {
    id: "confirm-ground-logistics",
    group: "Local Operations",
    title: "Coordinate local transport and hospitality",
    description: "Set out pickup points, vehicle needs, meal arrangements and local support contacts.",
    owner: "Logistics team"
  },
  {
    id: "final-team-briefing",
    group: "Team Readiness",
    title: "Distribute the final mission briefing",
    description: "Bring the latest programme, role assignments, travel notes and practical guidance together.",
    owner: "Secretariat"
  }
];

export const checklistGroups = [
  {
    title: "Travel documents",
    items: [
      { id: "passport", text: "Check passport validity and entry requirements" },
      { id: "visa", text: "Confirm visa or arrival approval requirements" },
      { id: "flight-ticket", text: "Save the confirmed flight itinerary" },
      { id: "insurance", text: "Arrange travel insurance" },
      { id: "copies", text: "Keep secure copies of essential documents" }
    ]
  },
  {
    title: "Payments & connectivity",
    items: [
      { id: "payment", text: "Prepare payment cards and local currency" },
      { id: "roaming", text: "Arrange roaming, SIM or eSIM access" },
      { id: "group-chat", text: "Join the mission communication channel" },
      { id: "power", text: "Pack a travel adapter and charged power bank" }
    ]
  },
  {
    title: "Clothing & luggage",
    items: [
      { id: "business-attire", text: "Prepare clothing for formal sessions" },
      { id: "team-wear", text: "Pack the designated APDC / Team Laos clothing" },
      { id: "shoes", text: "Bring suitable footwear for the programme" },
      { id: "weather", text: "Check the local forecast before packing" }
    ]
  },
  {
    title: "Health & working materials",
    items: [
      { id: "medication", text: "Pack personal medication and essentials" },
      { id: "dietary", text: "Share dietary or accessibility needs with the organiser" },
      { id: "emergency", text: "Save the relevant emergency contact information" },
      { id: "session-materials", text: "Prepare presentation files and required equipment" }
    ]
  }
];

export const scheduleDays = [
  {
    id: "1", label: "Day 1", date: "03/12", weekday: "FRIDAY",
    heading: "Day 1 · Programme outline",
    intro: "The main theme, activity sequence and supporting arrangements for 12 March will be entered after confirmation."
  },
  {
    id: "2", label: "Day 2", date: "03/13", weekday: "SATURDAY",
    heading: "Day 2 · Programme outline",
    intro: "Use this date panel for the day's main session, transitions, locations and assigned team leads."
  },
  {
    id: "3", label: "Day 3", date: "03/14", weekday: "SUNDAY",
    heading: "Day 3 · Programme outline",
    intro: "The detailed activities and expected outputs for 14 March remain open for the mission team to confirm."
  },
  {
    id: "4", label: "Day 4", date: "03/15", weekday: "MONDAY",
    heading: "Day 4 · Programme outline",
    intro: "Add the final programme, closing arrangements and departure coordination once they are approved."
  },
  {
    id: "before", label: "Before", date: "PRE-MISSION", weekday: "PREPARATION",
    heading: "Before the mission · Preparation plan",
    intro: "Track the planning milestones and readiness checks that need to be completed before the team travels."
  }
];

export const schedulePlaceholders = [
  { time: "TBC", item: "Programme item 01 · to be confirmed", details: "Add the session purpose, step-by-step flow, materials and any transition notes.", venue: "To be confirmed", lead: "To be assigned" },
  { time: "TBC", item: "Programme item 02 · to be confirmed", details: "Describe the activity sequence, important instructions and expected result.", venue: "To be confirmed", lead: "To be assigned" },
  { time: "TBC", item: "Programme item 03 · to be confirmed", details: "Add the next activity, movement arrangements or follow-up requirements.", venue: "To be confirmed", lead: "To be assigned" }
];

export const preMissionPlaceholders = [
  { date: "TBC", checkpoint: "Planning milestone 01", details: "Record the decision or deliverable that needs to be completed before travel.", lead: "To be assigned" },
  { date: "TBC", checkpoint: "Planning milestone 02", details: "Add the deadline, supporting action and person responsible for confirmation.", lead: "To be assigned" },
  { date: "TBC", checkpoint: "Final readiness review", details: "List the last checks that must be completed before the delegation departs.", lead: "To be assigned" }
];
