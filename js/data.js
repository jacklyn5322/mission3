// Mission 03 starter content. Update this file only when details have been confirmed by the mission owner.
// Keep private identity, passport, ticket reference and personal contact data out of this public project.
export const tasks = [
  { id: "confirm-mission-brief", group: "Mission Direction", title: "Agree the mission purpose and expected outcomes", description: "Set the shared priorities, intended results and key measures for Mission 03.", owner: "Mission leadership" },
  { id: "confirm-delegation", group: "People & Roles", title: "Finalise the delegation and workstream leads", description: "Confirm who is participating and name a point person for each area of work.", owner: "Secretariat" },
  { id: "confirm-programme", group: "Programme Design", title: "Shape the daily programme and session goals", description: "Arrange the main sessions in a workable order and define what each should achieve.", owner: "Programme team" },
  { id: "confirm-venue", group: "Venues & Resources", title: "Set the venue plan and technical requirements", description: "Check room capacity, layout, presentation equipment, interpretation and access needs.", owner: "Host liaison" },
  { id: "confirm-flights", group: "Travel Planning", title: "Gather and check each member's flight itinerary", description: "Record verified arrival and departure details so transfer groups can be organised.", owner: "Travel coordinator" },
  { id: "confirm-stay", group: "Accommodation", title: "Review lodging choices and room arrangements", description: "Compare location, availability, guest capacity, cancellation terms and overall price.", owner: "Accommodation lead" },
  { id: "confirm-ground-logistics", group: "Local Operations", title: "Coordinate transport, meals and local support", description: "Plan the vehicle schedule, pickup points, meal arrangements and on-site contacts.", owner: "Logistics team" },
  { id: "final-team-briefing", group: "Team Readiness", title: "Share the final briefing pack with the delegation", description: "Bring together the latest agenda, assigned actions, travel notes and emergency guidance.", owner: "Secretariat" }
];

export const checklistGroups = [
  { title: "Travel documents", items: [
    { id: "passport", text: "Review passport validity and entry conditions" },
    { id: "visa", text: "Check whether a visa or entry approval is required" },
    { id: "flight-ticket", text: "Secure the flight booking and save the itinerary" },
    { id: "insurance", text: "Arrange suitable travel insurance cover" },
    { id: "copies", text: "Store protected copies of essential travel documents" }
  ]},
  { title: "Payments & connection", items: [
    { id: "payment", text: "Prepare payment cards and local spending money" },
    { id: "roaming", text: "Choose a roaming, SIM or eSIM arrangement" },
    { id: "group-chat", text: "Join the mission communication group" },
    { id: "power", text: "Pack a travel adapter and charged power bank" }
  ]},
  { title: "Clothing & luggage", items: [
    { id: "business-attire", text: "Set aside clothing for formal appointments" },
    { id: "team-wear", text: "Pack the designated APDC / Team Laos wear" },
    { id: "shoes", text: "Bring suitable footwear for meetings and visits" },
    { id: "weather", text: "Check the forecast before choosing what to pack" }
  ]},
  { title: "Health & programme materials", items: [
    { id: "medication", text: "Pack personal medication and basic essentials" },
    { id: "dietary", text: "Tell the organiser about food or access requirements" },
    { id: "emergency", text: "Save the team's emergency contact information" },
    { id: "session-materials", text: "Prepare the laptop, presentation and required connectors" }
  ]}
];

export const scheduleDays = [
  { id: "1", label: "Day 1", date: "03/12", weekday: "FRI", heading: "Day 1 programme", intro: "Use this space to describe the main focus and intended outcome for 12 March." },
  { id: "2", label: "Day 2", date: "03/13", weekday: "SAT", heading: "Day 2 programme", intro: "Add the day's primary objective and any important notes for the delegation." },
  { id: "3", label: "Day 3", date: "03/14", weekday: "SUN", heading: "Day 3 programme", intro: "Outline the central activities and expected results for this date." },
  { id: "4", label: "Day 4", date: "03/15", weekday: "MON", heading: "Day 4 programme", intro: "Record the final day's activities, coordination notes and closing arrangements." },
  { id: "before", label: "Before", date: "PRE-MISSION", weekday: "PREPARATION", heading: "Preparation plan", intro: "Use this section for deadlines, pre-departure meetings and readiness checks." }
];

export const scheduleColumns = [
  { key: "time", label: "TIME" },
  { key: "item", label: "PROGRAMME ITEM" },
  { key: "details", label: "DETAILED FLOW / NOTES" },
  { key: "lead", label: "VENUE / LEAD" }
];

export const schedulePlaceholders = [
  { time: "TBC", item: "Programme item 01", details: "Add the session sequence, instructions or key talking points.", lead: "To be assigned" },
  { time: "TBC", item: "Programme item 02", details: "Add the next activity and any transition or preparation notes.", lead: "To be assigned" },
  { time: "TBC", item: "Programme item 03", details: "Add supporting information, required materials or follow-up actions.", lead: "To be assigned" }
];

export const preMissionPlaceholders = [
  { date: "TBC", checkpoint: "Preparation checkpoint 01", details: "Add the action, target output and any dependency that must be cleared.", lead: "To be assigned" },
  { date: "TBC", checkpoint: "Preparation checkpoint 02", details: "Record the deadline, supporting information and completion criteria.", lead: "To be assigned" },
  { date: "TBC", checkpoint: "Preparation checkpoint 03", details: "List the final readiness step and who will confirm it is complete.", lead: "To be assigned" }
];
