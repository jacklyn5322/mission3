// Run after installing functions dependencies and configuring Application Default Credentials.
// Usage: node scripts/seed-default-data.js
const admin = require('../functions/node_modules/firebase-admin');
admin.initializeApp({ credential: admin.credential.applicationDefault() });
const db = admin.firestore();
const tasks = [
  ['confirm-mission-brief','Mission Direction','Confirm the mission purpose and outcomes','Agree the priorities for Mission 03 and define what the team should accomplish.','Mission leadership'],
  ['confirm-delegation','People & Roles','Complete the delegation and role list','Verify the participating members and identify a point person for each work area.','Secretariat'],
  ['confirm-programme','Programme','Prepare the four-day programme','Arrange the sessions, transitions and intended outcomes for each mission day.','Programme team'],
  ['confirm-venue','Venue & Equipment','Confirm venues and session requirements','Check room access, capacity, layout, presentation equipment and connectivity.','Host liaison'],
  ['confirm-flights','Travel','Collect and verify flight itineraries','Gather confirmed arrival and departure information to plan transfer arrangements.','Travel coordinator'],
  ['confirm-stay','Accommodation','Review accommodation and room plans','Compare location, availability, room capacity, booking conditions and total cost.','Accommodation lead'],
  ['confirm-ground-logistics','Local Operations','Coordinate local transport and hospitality','Set pickup points, vehicle needs, meal arrangements and local support contacts.','Logistics team'],
  ['final-team-briefing','Team Readiness','Distribute the final mission briefing','Bring the latest programme, role assignments, travel notes and practical guidance together.','Secretariat']
];
(async()=>{
  const batch=db.batch(); const now=admin.firestore.FieldValue.serverTimestamp();
  batch.set(db.collection('mission').doc('mission-03'),{missionId:'mission-03',name:'APDC Mission 03',organization:'2026–2027 APDC Team Laos',slogan:'Stronger Together',startDate:'2027-03-12',endDate:'2027-03-15',timezone:'Asia/Vientiane',destination:'Vientiane, Laos',description:'Four days of connection, collaboration and shared progress. One team, moving forward together.',status:'planning',isPublished:true,updatedAt:now},{merge:true});
  tasks.forEach(([id,group,title,description,owner],index)=>batch.set(db.collection('tasks').doc(id),{group,title,description,owner,priority:'normal',sortOrder:index,isActive:true,allowMemberUpdate:true,isPublished:true,updatedAt:now},{merge:true}));
  batch.set(db.collection('accommodation').doc('main-hotel'),{hotelName:'Avani+ Lanexang Vientiane Hotel',description:'A contemporary city hotel in the historic heart of Vientiane, overlooking Chao Anouvong Park and the Mekong River.',address:'Fangum Road, Xiengyuen Village, Chanthabouly District, Vientiane, Laos',phone:'+856 21 618 886',websiteURL:'https://www.avanihotels.com/en/lanexang-vientiane',mapURL:'https://www.google.com/maps/search/?api=1&query=17.96279%2C102.60692',imageURL:'https://assets.avanihotels.com/image/upload/q_auto%2Cf_auto%2Cc_limit%2Cw_1920/media/minor/avani/images/lanexng-vientiane-hotel/00_homepage/avanilanexangvientianeexteriorday_1920x600.jpg',checkInTime:'15:00',checkOutTime:'12:00',airportTransferEstimate:'Approximately 15 minutes by car',status:'confirmed',isPublished:true,updatedAt:now},{merge:true});
  await batch.commit(); console.log('Default Mission 3 data seeded.'); await admin.app().delete();
})().catch(error=>{console.error(error);process.exitCode=1;});
