# Legacy content (retired from the public site)

Hardcoded text that the old site rendered. It was removed from the code during the redesign and is kept
here so nothing is lost. Database data was not touched.

Status legend:
- **Migrated**: copied into editable data by `npm run migrate:redesign` (backend).
- **Archived**: kept here only. It is not shown anywhere.

## Gift / thank-you content (archived, never shown again)

- Intro splash (`IntroSplash.jsx`): tricolour background, DM photo, "CODE CHURU" logo animation, label
  "District Collector, Churu", 3-second timer on every page load.
- Thank-you hero (`Thankyouhero.jsx`): carousel titled "Reasons we're grateful to DM Sir", greeting
  "DM Sir,", line "Big dreams deserve big support.", one card per gratitude event (below).
- Page loader (`PageLoader.jsx`): Code Churu branded loading screen.
- Footer (`Footer.jsx`): brand "District Administration, Churu", tagline "Public service • Digital presence",
  text "Stories, initiatives and moments from the district — a digital window into public service and progress.
  Churu, moving forward."
- Closing statement (`ClosingStatement.jsx`): "Every initiative leaves a story." "Explore the initiatives,
  stories and moments that document public service and progress across Churu." Labels "District
  Administration", "Churu, Rajasthan", "Public service · Innovation · People".
- Page title in `index.html`: "District Administration Churu".

## Churu-specific homepage sections (archived; the facts belong to the Churu posting)

- Hero slogans (`herosection.jsx`): "समृद्ध चूरू, विकसित चूरू" / "People First • Progress Together • Pride of Churu";
  "पारदर्शी प्रशासन, तीव्र प्रगति" / "Transparent Governance • Rapid Development"; "हर गांव, हर नागरिक साथ" /
  "Every Village • Every Citizen • Our Priority"; "प्रगति हमारा लक्ष्य" / "Progress with Purpose".
- Hero (`Hero.jsx`): "Building a better Churu.", "People first.", "Serving with purpose", "Leadership • Service •
  Transformation", "A glimpse into ideas, initiatives and work shaping the district — people, progress and public
  service brought together."
- Leadership (`Leadership.jsx`): heading "A Message to the Citizens of Churu"; text "Our administration prioritizes
  transparent service delivery, fast grievance redressal, and holistic rural-urban development for every corner of
  the district."; quote "True public service is measured by the progress of the most vulnerable."
  (unverified, so archived only).
- Initiative showcase: "Work in action", "Ideas into action", "Initiatives across Churu", "Explore initiatives that
  turn local challenges into practical solutions and measurable public impact."
- Visual story / gallery preview: "Visual story", "A place in motion.", "Moments from Churu", "People, places and
  moments that make the work of public service visible."
- Blog feed on home: "Latest stories", "Stay updated with the latest work, initiatives and developments across
  District Churu — like, comment and read the full story right here."
- Backend `HomepageService` default document (created automatically when empty): eyebrow "District
  Administration", headline "District Churu, Rajasthan", subheadline "Official public portal of Shri Abhishek
  Surana, IAS, District Collector & DM.", impact stats "Gram Panchayats Covered 250+", "Citizen Grievances
  Resolved 98.4%", "Model Schools Developed 120+". **Not verified. Archived only, never shown.**

## Placeholder testimonials (archived, NOT migrated)

`TestimonialsSection.jsx` begins with "DATA — replace with real names, designations, photos and quotes once
ready." Every card used the DM's own photo. The names (Rajendra Poonia, Kavita Sharma, Mahaveer Prasad Jangid,
Dr. Anjali Meghwal, Suresh Kumar Saini, Neha Choudhary, Vikram Singh Rathore, Pooja Vyas) and quotes are
placeholders. They must not be presented as real testimonials.

About page "student voices" begin with "These are illustrative placeholders … swap in the real 20 once you
have them". They gave one sample "thought" for each startup founder (Mohit Darji / MEET-AI, Lakshmi Jangid /
Fisto Up, Aashish Kumar / Vultus-Go, …). Archived only. Real quotes can be added as testimonials on the Churu
posting from the admin panel.

## About page (migrated into site settings when empty)

> The text below is the old wording, kept as an archive. The migration does **not** copy its unsourced claims:
> the Forest Service rank, the school's name and years, the IIT years, NSS and the "records identify" line.
> It also writes "Mount Abu" for "Abu Road". See `ABOUT_SOURCES.md`.

- Title "District Collector & District Magistrate, Churu"; cadre line "Rajasthan Cadre · IAS · 2018 Batch".
- Intro: "A journey that began in investment banking, reached All India Rank 10, and now serves Churu district —
  bringing innovation, technology and education to every corner of it."
- Biography (4 paragraphs), migrated to `aboutContent`:
  1. Shri Abhishek Surana is an Indian Administrative Service officer of the Rajasthan cadre. He currently serves
     as District Collector & District Magistrate of Churu, Rajasthan. Public professional and government-linked
     records identify him as a Rajasthan-cadre IAS officer with administrative experience across the state.
  2. He completed his Bachelor of Technology in Electrical Engineering from the Indian Institute of Technology
     Delhi. His public profile records this education from 2008 to 2011, alongside involvement in student and
     social initiatives including NSS and other technical and innovation-oriented activities.
  3. Before entering the civil services, he worked in the private sector, including experience associated with
     investment banking. He returned to India to pursue the Civil Services Examination — securing All India Rank
     10 in 2017, along with Rank 2 in the Indian Forest Service examination.
  4. Since joining the IAS, he has served in several administrative roles across Rajasthan — including Bikaner,
     Chomu, Abu Road, Jodhpur and Jaipur — before taking charge as District Collector & District Magistrate of
     Churu. His tenure here has centered on education, technology, innovation, sustainability and public-service
     delivery.
- Education, migrated to `education`: School Education, Central Academy, Bhilwara (2003 – 2005); B.Tech,
  Electrical Engineering, Indian Institute of Technology Delhi (2008 – 2011).
- Journey cards (archived; covered by biography + postings): Private Sector; Civil Services Examination;
  Administrative Assignments; District Collector & DM, Churu.
- Values (archived): Innovation, Technology for Impact, Education & Skills, Sustainable Development, each with a
  one-line description.

## Code Churu (migrated into the Churu posting as custom sections, images kept in `/public/images`)

### Gratitude events (`src/data/gratitudeEvents.js`, used by ThankYouHero)

- **Coding Bootcamp** (image `/images/events/bootcamp.png`)
  - thank-you line: "for creating a space where we could learn by building. The bootcamp gave us confidence, real skills and the courage to start."
  - description: "We came in curious, and left knowing how to build."
- **EduHack Hackathon** (image `/images/events/hackathon.jpeg`)
  - thank-you line: "for giving our ideas a place to become real projects. The hackathon pushed us to solve real problems with technology."
  - description: "One night, one idea, one working prototype."
- **Learning From Industry** (image `/images/events/intrections.jpeg`)
  - thank-you line: "for the opportunities to meet, learn from and interact with inspiring people. These conversations showed us what's possible beyond the classroom."
  - description: "A glimpse of the industry, straight from the people in it."
- **Building Real Projects** (image `/images/events/projects.jpeg`)
  - thank-you line: "for believing that students can build meaningful things. Your initiatives gave us the confidence to turn ideas into working projects."
  - description: "From a sketch on paper to something that actually runs."
- **Laptops for Students** (image `/images/events/laptops.png`)
  - thank-you line: "for helping us dream bigger and learn better. The laptops have opened new doors for our education, creativity and future."
  - description: "Your support gave us more than a laptop — it gave us new possibilities."

### Startups (`src/data/startupData.js`, used by BootcampStartups)

Section badge "Code Churu Bootcamp", heading "20 Ideas. 20 Startups. Infinite Potential.", text "DM Sir ke guidance mein, 20 young minds ne apne ideas ko startups mein badla. Yeh sirf shuruaat hai, manzil abhi baaki hai."

| # | Startup | Tagline | Category | Team | Description |
|---|---|---|---|---|---|
| 1 | MEET-AI | Smarter Meetings, Better Attendance | EdTech | Mohit Darji (Founder) | MEET-AI is a professional online meeting platform that integrates video conferencing with advanced attendance management, participant tracking, scheduling, and secure collaboration features. |
| 2 | Fisto Up | Taking Local Products to Wider Markets | Marketplace | Lakshmi Jangid (Founder), Tansukh (Co-Founder) | Fisto Up is an e-commerce platform designed to enable local producers and artisans to promote and sell their products to a broader customer base. |
| 3 | Vultus-Go | AI-Powered Attendance Recognition | AI & Automation | Aashish Kumar (Founder), Mayank Maharshi (Co-Founder) | Vultus-Go is an AI-powered facial recognition attendance system designed to automatically record attendance through cameras and reduce manual processes. |
| 4 | Nehu (DNB & CO.) | Creating Opportunities from Anywhere | Women Empowerment | Neha Goyal (Founder) | Nehu focuses on work-from-home opportunities in education and healthcare through virtual teaching and medical consultation services. |
| 5 | QuickAmbu | Emergency Care, Faster | HealthTech | Narpat Singh (Founder), Himesh Singh (Co-Founder), Sarwar Singh (Co-Founder) | QuickAmbu is a mobile and web-based ambulance booking and live-tracking platform designed to improve emergency veterinary healthcare access in rural areas. |
| 6 | Pushpance | Turning Flower Waste into Value | Sustainability | Laxmi Kumari (Founder), Mahima Jangid (Co-Founder) | Pushpance converts flower waste from temples, events, and markets into useful products such as incense sticks, organic compost, and decorative products. |
| 7 | Aryansh Agritech | Smart Technology for Better Soil | AgriTech | Arati (Founder), Jaishree Prajapat (Co-Founder), Dhapa (Co-Founder) | Aryansh Agritech focuses on smart monitoring of temperature and soil moisture to create suitable conditions for earthworms and support healthier, more productive soil. |
| 8 | LocaStay | Finding the Right Place, Made Simple | PropTech | Shiva (Founder), Himanshu (Co-Founder) | LocaStay is an online rental platform connecting tenants with property owners through a transparent and user-friendly accommodation search system. |
| 9 | PartLoop | Giving Pre-Owned Products a New Life | Marketplace | Ankit Kumar (Founder), Shyam Sunder (Co-Founder) | PartLoop is a digital marketplace enabling secure buying, selling, and exchange of pre-owned products within local communities. |
| 10 | CarePlus | Better Emergency Care for Animals | HealthTech | Deepika (Founder), Parmeshwari (Co-Founder), Neelam (Co-Founder) | CarePlus is a mobile and web-based ambulance booking and live-tracking platform for veterinary emergency services in rural areas. |
| 11 | Student Mirror | Connecting Parents with Student Progress | EdTech | Ankit Prajapati (Founder), Murlidhar Tiwari (Co-Founder), Ashok (Co-Founder) | Student Mirror is a real-time student monitoring and progress-tracking platform for schools and parents. |
| 12 | LokArt | Local Art, Wider Markets | Marketplace | Kavita (Founder), Anita (Co-Founder), Nikita (Co-Founder) | LokArt is an online marketplace dedicated to promoting and selling locally produced handmade products while supporting rural artisans and traditional crafts. |
| 13 | Verdora | Fresh Produce, Delivered Better | AgriTech | Jitender (Founder), Yuvraj (Co-Founder), Chhaganlal (Co-Founder) | Verdora is an online fresh produce ordering and doorstep delivery platform connecting customers with local vendors. |
| 14 | Agri-X | AI for Healthier Crops | AgriTech | Satish Kumar (Founder) | Agri-X is an AI-powered Crop Doctor platform that helps farmers detect crop diseases, monitor crop health, and receive real-time recommendations. |
| 15 | QuesGen-AI | Personalized Practice with AI | AI & EdTech | Tejash (Founder) | QuesGen-AI is an AI-driven platform that generates customized practice papers and mock tests based on students' learning levels and subjects. |
| 16 | RozWork | Connecting People with Local Work | Employment Tech | Eshwar (Founder), Rahul Saroha (Co-Founder) | RozWork is a labor booking platform connecting customers with skilled and unskilled local workers through a mobile application. |
| 17 | CraftoFy | Find the Right Professional | Marketplace | Dhanraj Suthar (Founder) | CraftoFy is a digital marketplace connecting customers with interior designers, engineers, and skilled professionals. |
| 18 | Yantra Kisan | Agricultural Machinery, Made Accessible | AgriTech | Himanshu (Founder), Prince (Co-Founder) | Yantra Kisan is an online platform for renting and booking agricultural machinery and equipment, helping farmers access farm technology without high ownership costs. |
| 19 | WedStor | Your Wedding, Simplified | EventTech | Zaahid Khan (Founder) | WedStor is a comprehensive event management and wedding services platform integrating planning, vendor management, and event-related shopping. |
| 20 | Beauty & Click | Beauty Services, Just a Click Away | BeautyTech | Kiran Rao (Founder) | Beauty & Click is an online platform for discovering and booking professional makeup artists and beauty professionals. |
