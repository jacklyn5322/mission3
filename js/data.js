// Mission 03 starter content. Replace only with information confirmed by the mission owner.
// Do not add passport numbers, booking references, personal phone numbers or other sensitive data.
export const tasks = [
  { id: "confirm-mission-brief", group: "Direction & Governance", title: "Confirm mission dates, objectives and host expectations", description: "Agree the mission purpose, working dates and success measures.", owner: "Mission leadership" },
  { id: "confirm-delegation", group: "People & Delegation", title: "Confirm delegation list and role owners", description: "Confirm who is attending and who leads each workstream.", owner: "Secretariat" },
  { id: "confirm-programme", group: "Programme & Venue", title: "Draft the programme and session objectives", description: "Build a realistic run of show with clear outcomes for each session.", owner: "Programme team" },
  { id: "confirm-venue", group: "Programme & Venue", title: "Confirm venues, room setup and AV requirements", description: "Check capacity, seating, interpretation, equipment and access.", owner: "Host liaison" },
  { id: "confirm-flights", group: "Travel & Accommodation", title: "Collect and verify delegation flight details", description: "Record arrival and departure information for transport grouping.", owner: "Travel coordinator" },
  { id: "confirm-stay", group: "Travel & Accommodation", title: "Compare accommodation and confirm rooming plan", description: "Check dates, capacity, location, cancellation terms and total cost.", owner: "Accommodation lead" },
  { id: "confirm-ground-logistics", group: "Ground Logistics", title: "Arrange transfers, local transport and meal plan", description: "Confirm vehicle capacity, pickup grouping and dietary requirements.", owner: "Logistics team" },
  { id: "final-team-briefing", group: "Communications & Readiness", title: "Run final team briefing and publish the latest mission pack", description: "Review schedule, owners, emergency contacts and outstanding actions.", owner: "Secretariat" }
];

export const checklistGroups = [
  { title: "Documents & travel", items: [
    { id: "passport", text: "Check passport validity and entry requirements" },
    { id: "visa", text: "Confirm visa or entry authorisation requirements" },
    { id: "flight-ticket", text: "Book flight and keep a copy of the itinerary" },
    { id: "insurance", text: "Arrange travel insurance" },
    { id: "copies", text: "Keep secure digital and paper copies of key documents" }
  ]},
  { title: "Money & connectivity", items: [
    { id: "payment", text: "Prepare payment cards and suitable local currency" },
    { id: "roaming", text: "Arrange roaming, SIM or eSIM" },
    { id: "group-chat", text: "Join the mission communication channel" },
    { id: "power", text: "Prepare universal adapter and power bank" }
  ]},
  { title: "Clothing & personal kit", items: [
    { id: "business-attire", text: "Prepare business attire for official meetings" },
    { id: "team-wear", text: "Prepare APDC / Team Laos team wear" },
    { id: "shoes", text: "Pack comfortable and appropriate footwear" },
    { id: "weather", text: "Check local weather and pack accordingly" }
  ]},
  { title: "Health & session kit", items: [
    { id: "medication", text: "Pack personal medication and basic supplies" },
    { id: "dietary", text: "Share dietary requirements with the organiser" },
    { id: "emergency", text: "Save the mission emergency contact information" },
    { id: "session-materials", text: "Prepare laptop, presentation and required adapters" }
  ]}
];

export const scheduleDays = [
  { id: "1", label: "DAY 01", title: "Arrival & orientation" },
  { id: "2", label: "DAY 02", title: "Exchange & programme" },
  { id: "3", label: "DAY 03", title: "Leadership & local engagement" },
  { id: "4", label: "DAY 04", title: "Closing & departure" }
];
