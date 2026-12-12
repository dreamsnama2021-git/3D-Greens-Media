// Site content: pages, services, clients, team, testimonials. Ported from the original single-file site.
// media: what each homepage card shows — its own photo (img) or a short clip (clip + poster).
// For now: free Unsplash photos as placeholders (to be replaced with our own later)
const un = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=70`;
export const CARDS = [
    { label: 'Who we are', title: 'About', media: { img: un('1572021335469-31706a17aaef') }, text: 'Full-suite digital marketing agency · Mumbai',
      a: 'rgba(20,70,72,.55)', b: 'rgba(8,30,34,.72)', rim: '#3f8f86', glow: 'rgba(80,220,200,.25)', streaks: ['#66ffe0', '#3fa9ff'] },
    { label: 'Websites & Landing Pages', title: 'Website Development', media: { img: un('1498050108023-c5249f4df085') }, text: 'Static & e-commerce · 135+ sites delivered',
      a: 'rgba(70,30,100,.55)', b: 'rgba(28,10,44,.72)', rim: '#7a4bb0', glow: 'rgba(200,110,255,.25)', streaks: ['#ff7ad9', '#7f8cff'] },
    { label: 'Creatives · Performance · 3D', title: 'Social Media', media: { img: un('1784729554026-29b8857f85c7') }, text: '19000+ creatives delivered',
      a: 'rgba(110,52,24,.55)', b: 'rgba(46,18,8,.72)', rim: '#9a5a32', glow: 'rgba(255,110,60,.22)', streaks: ['#ffb36b', '#ff4fa3'] },
    { label: 'Shoots · After Movies · Reviews', title: 'Production', media: { img: un('1625690303837-654c9666d2d0') }, text: '500+ professional shoots',
      a: 'rgba(100,24,40,.55)', b: 'rgba(40,8,16,.72)', rim: '#a83a52', glow: 'rgba(255,80,110,.22)', streaks: ['#ff5c7a', '#ffb36b'] },
    { label: 'On-ground experiences', title: 'Offline', media: { img: un('1557858310-9052820906f7') }, text: 'Coming soon',
      a: 'rgba(96,74,18,.55)', b: 'rgba(40,30,6,.72)', rim: '#b08a2a', glow: 'rgba(255,200,70,.22)', streaks: ['#ffd36b', '#ff7a3d'] },
    { label: 'Partners & brands', title: 'Our Clients', media: { img: un('1521791136064-7986c2920216') }, text: '170+ happy clients',
      a: 'rgba(22,48,92,.55)', b: 'rgba(8,18,40,.72)', rim: '#3f6aa8', glow: 'rgba(80,150,255,.22)', streaks: ['#7fd0ff', '#b46bff'] },
    { label: 'Case studies & insights', title: 'Blog', media: { img: un('1499750310107-5fef28a66643') }, text: 'Stories, ideas & FAQs',
      a: 'rgba(92,62,18,.55)', b: 'rgba(40,26,8,.72)', rim: '#8a6a2a', glow: 'rgba(255,170,60,.22)', streaks: ['#f5e663', '#ff3b3b'] },
    { label: 'Behind the scenes', title: 'Gallery', media: { img: un('1768508951262-42931f7ad924') }, text: 'Our most beautiful memories',
      a: 'rgba(96,28,84,.55)', b: 'rgba(38,8,34,.72)', rim: '#a8449a', glow: 'rgba(255,100,220,.22)', streaks: ['#ff7ad9', '#ffd36b'] },
    { label: 'Careers & programs', title: 'Career', media: { img: un('1635350736475-c8cef4b21906') }, text: 'Jobs & certificate program',
      a: 'rgba(24,72,44,.55)', b: 'rgba(8,30,18,.72)', rim: '#3f8a5a', glow: 'rgba(90,255,150,.2)', streaks: ['#b6ff6b', '#3fffc0'] },
    { label: "Let's talk", title: 'Contact Us', media: { img: un('1553775282-20af80779df7') }, text: 'Dahisar East, Mumbai · +91 9324844215',
      a: 'rgba(18,60,96,.55)', b: 'rgba(6,24,40,.72)', rim: '#3a7ab0', glow: 'rgba(70,170,255,.22)', streaks: ['#5fd0ff', '#6bffb8'] },
  ];
  // where each card's clip starts in showreel.mp4 (seconds); each card loops ~7s from there
export const CLIP_STARTS = [2, 10, 18, 26, 34, 42, 50, 58, 65, 72], CLIP_LEN = 7;
export const R2 = 'https://pub-ea0842920fce44c882e75d83c435cffb.r2.dev/';
export const STATS = { clients: ['170+', 'Happy Clients'], sites: ['135+', 'Websites Delivered'], creatives: ['19000+', 'Creatives Delivered'], shoots: ['500+', 'Professional Shoots'] };
export const PROCESS = [['Strategy', 'Comprehensive business analysis, market research, and personalized digital strategies to drive measurable growth.'],
                   ['Optimization & Creation', 'Eye-catching content, high-performing campaigns, and engaging visuals designed to convert viewers into customers.'],
                   ['Analysis', 'Continuous monitoring, optimization, and ROI measurement to ensure sustainable business growth.'],
                   ['Distribution', 'Strategic content distribution across Instagram, Facebook, Google, LinkedIn, and YouTube for maximum visibility.']];
export const CONTACT = { email: 'info@greensmedia.co.in', phone: '+91 9324844215',
    address: '415, Diamond Industrial Estate, Ketki Pada, Dahisar East, Mumbai - 400068, Maharashtra' };
  // team from greensmedia.co.in/about: [name, role, photo number in the site's team/ storage]; first three = "Our experts"
export const TEAM = [['Sudarshan Saha', 'CEO, Director', 3], ['Pritam Sarkar', 'CHRO, Director', 5], ['Siddhi Mehta', 'Senior Manager', 4],
    ['Rikita Vora', 'Manager', 6], ['Abdul Samad', 'Team Leader', 7], ['Khalil Shaikh', 'Video Editor', 8], ['Shivani Yadav', 'Administration Executive', 10],
    ['Krish Rathod', 'Video Editor', 12], ['Atharva Khadpe', 'Graphic Designer', 9], ['Shraddha Pandey', 'Social Media Executive', 11]];
export const cxv = k => { const c = CARDS[k % CARDS.length]; return `--ca:${c.a};--cb:${c.b};--rim:${c.rim};--cg:${c.glow};--cs:${c.streaks[0]}`; };
export const WORK = [
    ['Ideal Group of Companies', 'idealgroupofcompanies.in', 'https://www.idealgroupofcompanies.in/', 'static', 'Real estate developer', 'idealgroupofcompanies'],
    ['Hairmac Professional', 'hairmac.in', 'https://hairmac.in/', 'ecom', 'Hair care products store', 'hairmac'],
    ['Gourinex Industries', 'gourinex-industries.com', 'https://www.gourinex-industries.com/', 'static', 'Specialty chemicals', 'gourinex-industries'],
    ['Param Corporation', 'paramcorp.in', 'https://paramcorp.in/', 'static', 'Pharma brand promotion', 'paramcorp'],
    ['Fire Beat', 'firebeat.in', 'http://firebeat.in/', 'ecom', 'Gadgets & accessories store', 'firebeat'],
    ['Sai Industrial Solutions', 's-industrialsolutions.com', 'https://s-industrialsolutions.com/', 'static', 'Industrial products & solutions', 's-industrialsolutions'],
    ['Medicosmo Formulations', 'medicosmoformulations.com', 'https://www.medicosmoformulations.com/', 'static', 'Hair & skin care manufacturer', 'medicosmoformulations'],
    ['Talent Miner', 'talentminer.in', 'https://talentminer.in/', 'static', 'Recruitment portal', 'talentminer'],
    ['Sameer Corporation', 'sameercorporation.in', 'https://sameercorporation.in/', 'static', 'Manufacturing & trading', 'sameercorporation'],
    ['Ankit Hardware', 'ankithardware.com', 'https://ankithardware.com/', 'static', 'Hardware product catalogue', 'ankithardware'],
    ['Arc Studios', 'arcstudios.in', 'https://arcstudios.in/', 'static', 'Design studio', 'arcstudios'],
    ['Fairplay', 'fairplay1.store', 'https://fairplay1.store/', 'static', 'Sports & gaming platform', 'fairplay1'],
    ['La Rosa Trading', 'larosatrading.com', 'https://larosatrading.com/', 'static', 'Procurement, FMCG & industrial supplies', 'larosatrading'],
    ['Uday Multiprint', 'udaymultiprint.in', 'https://udaymultiprint.in/', 'static', 'Printing & packaging solutions', 'udaymultiprint'],
    ['United Fire Safety', 'unitedfire.in', 'https://unitedfire.in/', 'static', 'Fire safety services', 'unitedfire'],
    ['RN & Associates', 'rnandassociates.com', 'https://www.rnandassociates.com/', 'static', 'Interior design & architecture', 'rnandassociates'],
  ];
export const LOGOS = [   // client wall: famous brands first (they take the front, centre boxes), then our clients
    ["The Times of India", "/clients/the-times-of-india.webp"], ["Adani Realty", "/clients/adani-realty.webp"], ["Bajaj Allianz", "/clients/bajaj-allianz.webp"], ["Dr Batra's", "/clients/dr-batra-s.webp"],
    ["PPI Homeware", "/clients/ppi-homeware.webp"], ["Hubtown", "/clients/hubtown.webp"], ["Binny's", "/clients/binny-s.webp"], ["Khadi Shuddha", "/clients/khadi-shuddha.webp"],
    ["WE School", "/clients/we-school.webp"], ["Macloeds", "/clients/macloeds.webp"], ["OrangeWood", "/clients/orangewood.webp"], ["Cotton Culture", "/clients/cotton-culture.webp"],
    ["SMS Scientific", "/clients/sms-scientific.webp"], ["Magnum", "/clients/magnum.webp"], ["Orchids", "/clients/orchids.webp"], ["Princecol Adhesives", "/clients/princecol-adhesives.webp"],
    ["Hairmac Professional", "/clients/hairmac-professional.webp"], ["Raviraj Realty", "/clients/raviraj-realty.webp"], ["Tiranga Autotech", "/clients/tiranga-autotech.webp"], ["Palkhi Jewellers", "/clients/palkhi-jewellers.webp"],
    ["Zero Pollute", "/clients/zero-pollute.webp"], ["Redma Ideas", "/clients/redma-ideas.webp"], ["Auto Institute", "/clients/auto-institute.webp"], ["Medicosmo", "/clients/medicosmo.webp"],
    ["Param Corporation", "/clients/param-corporation.webp"], ["ARC Architects", "/clients/arc-architects.webp"], ["M S More & Co", "/clients/m-s-more-and-co.webp"], ["Axnoy EV", "/clients/axnoy-ev.webp"],
    ["Axnoy Industries", "/clients/axnoy-industries.webp"], ["YGA International", "/clients/yga-international.webp"], ["Ornomart", "/clients/ornomart.webp"], ["Sunlight Dresses", "/clients/sunlight-dresses.webp"],
    ["Lai's Ayurveda", "/clients/lai-s-ayurveda.webp"], ["Giftlane", "/clients/giftlane.webp"], ["Sotto Tree", "/clients/sotto-tree.webp"], ["Trishakti Energy", "/clients/trishakti-energy.webp"],
    ["Zyron EV Scooters", "/clients/zyron-ev-scooters.webp"], ["Ankit", "/clients/ankit.webp"], ["Heavenz", "/clients/heavenz.webp"], ["Ecolectric Mobility", "/clients/ecolectric-mobility.webp"],
    ["Fairplay1", "/clients/fairplay1.webp"], ["Sai Industrial Solutions", "/clients/sai-industrial-solutions.webp"], ["Kumkum Beauty Centre", "/clients/kumkum-beauty-centre.webp"], ["Babybohara", "/clients/babybohara.webp"],
    ["RN & Associates", "/clients/rn-and-associates.webp"], ["Bharat E-Waste", "/clients/bharat-e-waste.webp"], ["Libratherm", "/clients/libratherm.webp"], ["Rilox EV", "/clients/rilox-ev.webp"],
    ["Ideal Group", "/clients/ideal-group.webp"], ["Bhairav Jewellers", "/clients/bhairav-jewellers.webp"], ["IcedOut Legacy", "/clients/icedout-legacy.webp"], ["Kids Jewellery", "/clients/kids-jewellery.webp"],
    ["Herbostra", "/clients/herbostra.webp"], ["Bridal Dreams", "/clients/bridal-dreams.webp"], ["Ace Vanity", "/clients/ace-vanity.webp"], ["GCC International School", "/clients/gcc-international-school.webp"],
    ["Ace Digital Infotech", "/clients/ace-digital-infotech.webp"], ["KnoWerX", "/clients/knowerx.webp"], ["NOI Novity-O-Infinity", "/clients/noi-novity-o-infinity.webp"], ["United Fire", "/clients/united-fire.webp"],
    ["Fun & Flips", "/clients/fun-and-flips.webp"], ["Mandala Organics", "/clients/mandala-organics.webp"], ["Money 2 Me", "/clients/money-2-me.webp"], ["Hygiene On Wheels", "/clients/hygiene-on-wheels.webp"],
    ["Gourinex Industries", "/clients/gourinex-industries.webp"], ["Sameer Corporation", "/clients/sameer-corporation.webp"], ["Cimton", "/clients/cimton.webp"], ["ZJM Exports", "/clients/zjm-exports.webp"],
    ["WinOut", "/clients/winout.webp"], ["Vayana", "/clients/vayana.webp"], ["Trieye", "/clients/trieye.webp"], ["Thordiam", "/clients/thordiam.webp"],
    ["Surgilife", "/clients/surgilife.webp"], ["Svas", "/clients/svas.webp"], ["Servicestan", "/clients/servicestan.webp"], ["Posture", "/clients/posture.webp"],
    ["NumPay", "/clients/numpay.webp"], ["Mohan Spintex", "/clients/mohan-spintex.webp"], ["Mitras Outfit", "/clients/mitras-outfit.webp"], ["Manindi", "/clients/manindi.webp"],
    ["Lowcal", "/clients/lowcal.webp"], ["Seagull Resort", "/clients/seagull-resort.webp"], ["Keva", "/clients/keva.webp"], ["Kerrato", "/clients/kerrato.webp"],
    ["Kashi", "/clients/kashi.webp"], ["JazzyBeats", "/clients/jazzybeats.webp"], ["Intro Payment", "/clients/intro-payment.webp"], ["Indo Weave", "/clients/indo-weave.webp"],
    ["ICT", "/clients/ict.webp"], ["HYQI", "/clients/hyqi.webp"], ["Health Care Nation", "/clients/health-care-nation.webp"], ["Gravity Gym", "/clients/gravity-gym.webp"],
    ["Gr Herbals", "/clients/gr-herbals.webp"], ["Net AI", "/clients/net-ai.webp"], ["Faral Box", "/clients/faral-box.webp"], ["Excel", "/clients/excel.webp"],
    ["EkoreBorn", "/clients/ekoreborn.webp"], ["DBB", "/clients/dbb.webp"]];
export const LOGO_LOCAL = { 'binnys.png': '/work/logos/binnys.png' };   // trimmed copies (the original is a tiny mark on a huge empty canvas)
export const logoSrc = file => file[0] === '/' ? file : LOGO_LOCAL[file] || R2 + 'client%20logo/' + encodeURIComponent(file);
export const LOGO_WHITE = new Set(["/clients/kerrato.webp", "/clients/numpay.webp", "/clients/trieye.webp", "/clients/zyron-ev-scooters.webp", "/clients/raviraj-realty.webp", "/clients/binny-s.webp", "/clients/gcc-international-school.webp"]);   // white artwork: needs a dark tile on white boxes
export const TV = R2 + 'client%20testimonials/';
// Work from greensmedia.co.in, shown here straight from the same links (R2 storage, YouTube, Instagram, Momento360)
const r2 = p => R2 + encodeURI(p);
export const ORIG = {
  posts: ['PRINCECOL 2025 (3).jpg', 'Prince col creative krish  (15).jpg', 'Step into a world where modern comforts meet timeless serenity. At Raviraj Realty, every home i.webp',
    'Babybohara creative  (8).jpg', 'Let’s honor our great nation by celebrating the spirit of unity, pride, and progress on this Re.webp', 'PRINCECOL 2025 (1) (1).jpg',
    'WhatsApp Image 2025-10-30 at 4.38.48 PM (1).jpeg', 'WhatsApp Image 2025-12-18 at 6.01.12 PM.jpeg', 'babybohara static 5 (1).jpg', 'get.webp', 'hair mac static 1 (1).jpg',
    'hair mac static 3 option (1).jpg', 'hairmac creative 3.jpg', 'instagram New grid layout (5).jpg', 'plakhi 9 static .jpg'].map(f => r2('service/social-media/' + f)),
  reels: ['DPGqRU1gF0j', 'DKeDNudg7r5', 'DL97AXfAKTu', 'DHsV9dAAsbv', 'DEAEUIfThve', 'DP80duyj4SW', 'DQEx_oOj0hX', 'DQrUxgUgfdN', 'DQZNN_-DfZE', 'DPY_W9Ej3_p'].map(id => 'ig:' + id),
  ads: ['Carry heavy loads with zero worries! 💪The Tiranga Vajra Electric Loader delivers unmatched pow.webp', 'PRINCECOL 2025 (1).jpg'].map(f => r2('service/Ad-campaign/' + f)),
  models: ['2', '4', '5', '7', '8'].map(n => r2(`service/3d/${n}.png`)),
  vr: ['u/8436ade8816c462682dc057c3096a0b0', 'u/9094e90e751d46208280e01c3e68b909', 'u/9135eab1fab5426e916202bfdc8aa47e', 'u/7515bcaff19e4099ba5b5f9d81f13e0a',
    'u/9081d2e9583e486d930d602bac7f45fc', 'u/87f7f93871234b3db0923f627a383247', 'u/166df2d8187944ea933e01a1885fefe9', 'uc/0f4981834f1b404991725922623b2bb8']
    .map(p => `vr:https://momento360.com/e/${p}?utm_campaign=embed&utm_source=other&heading=0&pitch=0&field-of-view=75&size=medium&display-plan=true`),
  photos: ['_D0A1504.JPG', '123 (1).jpeg', 'ADDY1400.JPG', 'SAM_1359 (1).JPG', 'WhatsApp Image 2025-08-05 at 4.33.29 PM (1).jpeg', '_DDY5236.JPG', '_DDY5333.JPG', '_DDY7857.JPG',
    '_MG_0788.JPG', '_MG_4115.JPG', '_MG_4374.JPG', '_MG_9432.JPG', 'cutting-5.jpg', '💍✨ Celebrate tradition with a modern twist at Palkhi Jewellers! Explore our beautiful collecti.webp'].map(f => r2('service/production/photo shoot/' + f)),
  videos: ['IqWyGi7mB20', 'NsxnPrj4g2U', 'HmAxk9H5c74', '0YqNUABxu8g', 'PxPIS5BnGiw', 'Qo3mqPdSyHo', '2TAoh2CQcMA', '15PyRpv9Hhc', 'tHexPcjNE0s', 'XyvAMC4mfoo'].map(id => 'yt:' + id),
  afterMovies: ['BPpChNKbTxw', 'J8B1c8hzOKQ', '2OsMLzRUj-w', 'QaK8uhB00ds', '3SMm4Rp41vg', 'LxYMIEy2O4Y', 'pAaGcIyk088', 'SOnybDBLse4', 'msiJyz7ckJU'].map(id => 'yt:' + id),
  reviews: ['6hc26q6VHds', 'YzPHokm343A', 'eFKPjKtLEng', 'JeZoG4Gp8mA', 'eEbpJN6f2Sw', '3cp-4ZkfBGw', 'XJcYjR8V2MU', 'f8Mhsb5RuyM', 'XzFqEgmIzXI', 'hg8Segd0tTE', '3y-WmvrbPsY',
    '9XFsgHfq-4E', 'BM3X3OMzy4E', '7RSNDjhwdps', 'NDMQUsKOcJE'].map(id => 'yt:' + id),
};
export const WASH = [['#ff6a5b', '#ffb36b'], ['#3a2a8f', '#ff7aa8'], ['#3aa8ff', '#9fe3ff'], ['#2f8f4e', '#b4d82a'], ['#ff8a3d', '#7a2cff'], ['#1f6f78', '#7fe0d0'], ['#b0306a', '#ffb3c8'], ['#3a4fd6', '#8fd0ff']];
export const STORY_SETS = {
    written: { title: 'Testimonial', tagline: 'Trusted by clients', counter: 'Reviews', items: [
      ['Rebekah', 'Fernandes', 'Ideal Builders', 'We’ve had a great experience working with Greens Media. They’re reliable, professional, and always deliver quality work on time. Communication is smooth, and they really understand our goals. We highly recommend them for anyone needing a dependable digital media team.'],
      ['Dhwani', 'Viradia', 'Social media client', 'Greensmedia has been managing our social media marketing since the past 5-6 months. Their team is very hardworking and involved in every creative that they come up with. Sudarshan as well as Siddhi have been on toes for every assignment including photoshoots, videography, grid designs, etc. Glad to have had them work for me and help me make my business page look aesthetic, and their guidance/suggestions have been pretty valuable for the growth of social media for my business. Thank you Greensmedia and team.'],
      ['Sanpras', 'Furtado', 'Ideal Group of Companies', 'I have been working with Greens Media for over a year now and have found it really nice, especially how flexible they are with accommodating our suggestions and tweaking marketing campaigns as per our feedback. The other great thing about working with Greens Media is it is like a one-stop solution for all your marketing needs.'],
      ['Nikhil', 'Jain', 'Client review', 'Their digital marketing expertise is top-notch! Outstanding results, boosted engagement and visibility. Professional, creative, and dedicated to client satisfaction. Highly recommend Greens Media for all your social media and digital marketing needs!'],
      ['Soumik', 'Dutta', 'Client review', 'Creative, proactive, and always on point. True partners in every sense!'],
      ['Naman', 'Parmar', 'Client review', 'Exceptional experience with Greens Media! Innovative approach and attention to detail. Special thanks to Siddhi for proactive support and creative insights. Highly recommend to any business aiming for tangible growth.'],
      ['Pritesh', 'Ranka', 'Client review', 'Dreamsnama is professional and expert in their field. Our digital presence is reaching new heights with their strategies and insights. Strongly recommended.'],
      ['Tanuj', 'Arora', 'E-commerce client', 'They did great research and built an effective marketing strategy for our e-commerce. Professional, timely, polite, and reasonably priced. Happy with the work — keep it up!'],
    ].map(([t1, t2, sub, quote], k) => ({ t1, t2, sub, quote, poster: `/gallery/g${String([1, 4, 6, 10, 2, 12, 9, 5][k]).padStart(2, '0')}.jpg`, g1: WASH[k][0], g2: WASH[k][1] })) },
    video: { title: 'Client Stories', tagline: 'Real stories. Real outcomes.', counter: 'Video stories', items: [
      ['Thordiam', 'Jewellery', 'Owner · Thordiam Jewellery', '✨ Client Diaries ✨ A sparkling review straight from the heart! 💎The owner of Thordiam Jewellery.mp4', 'Screenshot 2026-04-01 143021.png'],
      ['Arc', 'Studios', 'Video testimonial', 'ideal grp reel.mp4', 'Screenshot 2026-04-01 143146.png'],
      ['Tiranga', 'Automobiles', 'Saket Gokhale', 'saket gokhale.mp4', 'Screenshot 2026-04-01 143214.png'],
      ['Ankit', 'Hardware', 'Video testimonial', 'Ankit testimonial (2).mp4', 'Screenshot 2026-04-01 143130.png'],
      ['Ideal Group', 'of Companies', 'Sanpras Furtado', 'sanpras furtado (2).mp4', 'Screenshot 2026-04-01 143231.png'],
    ].map(([t1, t2, sub, v, p], k) => ({ t1, t2, sub, video: TV + encodeURIComponent(v), poster: TV + encodeURIComponent(p), g1: WASH[k][0], g2: WASH[k][1] })) },
  };
export const FAQS = [   // word for word from greensmedia.co.in/blog
    ["How long does it take to see results from digital marketing?", "Results from digital marketing typically take 3-6 months, depending on strategy, goals, and consistency. Patience and ongoing optimization are key for success."],
    ["What is performance marketing?", "Performance marketing is a results-oriented advertising model where advertisers pay for tangible actions like clicks, leads, or sales. It focuses on measurable outcomes, maximizing return on investment (ROI) through data-driven strategies and targeted SEO for optimized campaign success."],
    ["Difference between Google Ads or Meta Ads?", "Google Ads and Meta Ads (Facebook & Instagram) offer smart ways to grow your business online. Google Ads place your brand in front of users actively searching for related terms, tapping into strong intent. Meta Ads connect you with audiences through their interests and behaviors across social platforms. Both help expand reach, attract quality traffic, and improve conversion potential."],
    ["Is social media marketing really helpful?", "Yes, social media marketing is highly effective. It boosts brand awareness, drives targeted traffic, increases engagement, and helps build customer trust. With the right strategy and SEO-friendly content, it can significantly grow your online presence and conversions."],
    ["Difference between SEO and SEM?", "SEO (Search Engine Optimization) enhances your website's organic ranking on Google through the use of targeted keywords and high-quality content. In contrast, SEM (Search Engine Marketing) involves paid advertisements that allow your site to instantly appear at the top of search engine results. Both strategies are effective in increasing website traffic and generating leads."],
    ["Benefits of hiring a digital marketing agency?", "Hiring a digital marketing agency gives you a one-stop solution for all your online growth needs. From expert SEO and content creation to ad management and data analytics, they offer tailored strategies that boost your visibility, attract quality leads, and accelerate brand growth with measurable results."],
    ["Can digital marketing actually generate leads and sales?", "Yes, digital marketing can effectively generate quality leads and drive sales through targeted SEO, paid ads, social media campaigns, and content marketing. With the right strategy, it attracts the right audience and converts them into loyal customers."],
    ["How to measure ROI in marketing campaigns?", "To measure ROI in marketing campaigns, track key metrics such as website traffic, conversions, lead quality, and sales through tools like Google Analytics. Compare the revenue generated to the costs of the campaign to assess its performance and make data-driven improvements."],
    ["What's the difference between a landing page and a full website?", "A landing page captures leads and boosts sales by driving instant action from visitors. In contrast, a full website offers multiple pages that build trust, elevate the user experience, and let customers explore and shop anytime—24/7."],
    ["What kind of content works best for engagement — reels, carousels, or stories?", "Reels stand out among formats like carousels and stories for achieving the highest reach and engagement. Their short-form video format grabs audience attention and is favored by algorithms. While carousels are ideal for detailed content and stories create real-time connection."],
    ["Do I need a photoshoot if I'm just launching my brand online?", "In the early stages of launching your brand online, a photoshoot may not be essential. However, as your brand progresses, investing in professional photos becomes crucial for boosting sales and enhancing user experience. High-quality visuals not only improve your brand's credibility but also help attract and engage customers, making a significant impact on your website's appeal and overall performance."]];
export const DETAILS = [
    { slug: 'about', crumb: 'Company', hero: 'cine', noCta: true, noNext: true, pickNav: true,
      seo: { title: 'About Greens Media | Digital Marketing Agency in Dahisar, Mumbai',
        desc: 'Greens Media (formerly Dreamsnama) is a full-service digital marketing agency in Dahisar, Mumbai. 170+ brands trust our SEO, social media marketing, website development and video production team.' }, eyebrow: 'About Greens Media',
      sub: 'We are a full-suite digital marketing agency based in Dahisar, Mumbai. Focused on strategically optimizing brands with creative solutions.',
      heroStats: [STATS.clients, STATS.sites, STATS.creatives],
      blocks: [['abO2']] },

    { slug: 'website-development', crumb: 'Services', hero: 'web', noCta: true, noNext: true, eyebrow: 'Website Development',
      sub: 'Professional static and e-commerce websites — fast, secure, mobile-friendly and SEO-ready.',
      heroStats: [STATS.sites, STATS.clients, ['100%', 'Mobile-friendly builds']],
      blocks: [
        ['webprocess'],
        ['webshow'],
        ['intro', 'Overview', 'Websites that showcase your brand with <em>clarity and impact</em>.',
          ['We design professional websites that showcase your brand — built to be fast, secure and SEO-ready.',
           'From B2B brand sites to full online stores, every build is designed to increase traffic, convert visitors into buyers and grow your business online.'],
          ['Fast, secure & SEO-ready', 'Mobile-friendly on every screen', 'Built to convert visitors into enquiries']],
        ['solutions', 'Solutions', 'Two ways to take your brand <em>online</em>.', [
          ['Static Websites', 'We design professional static websites that showcase your brand with clarity and impact. Our static website design services are ideal for B2B companies, real estate firms, jewellery brands, and manufacturers—built to be fast, secure, and SEO-ready.',
            ['B2B', 'Real Estate', 'Architechs & Interiors']],
          ['E-commerce Websites', 'We design custom eCommerce websites that let your customers shop anytime, anywhere. Perfect for B2C brands, health & beauty, fashion & apparel stores, and more. Your online store will be fast, secure, mobile-friendly, and SEO-optimized, helping you increase traffic, convert visitors into buyers, and grow your business online.',
            ['Health & Beauty', 'Jewellery', 'FMCG']]]],
        ['services', 'What’s included', 'Everything your website <em>needs</em>.', '', [
          ['UI / UX Design', 'Layouts and journeys designed around how your customers browse and buy.'],
          ['Development', 'Fast, secure, responsive builds on a modern stack.'],
          ['SEO', 'SEO-ready structure and on-page optimisation so you get found on Google.']]],
        ]},   // creative process, clients marquee, quote and FAQ removed from this page

    { slug: 'social-media', crumb: 'Services', hero: 'social', noCta: true, eyebrow: 'Social Media Marketing',
      sub: 'We provide complete digital marketing solutions designed to help your business reach the right audience and achieve measurable results.',
      heroStats: [STATS.creatives, STATS.clients, ['5', 'Channels we run']],
      blocks: [
        // overview removed: the particle sphere now rises straight out from behind the banner into the services
        ['svShow', 'What we create', 'Our <em>services</em>.', 'Content and campaigns that convert — scroll to explore each one.', [
          ['Graphics Posts', 'We create compelling graphic creatives that make your brand stand out and engage your audience.', ['Feed &amp; story posts', 'Carousels', 'Festive creatives'], 'grid', '/work/services/graphics-golden-grace.webp|50% 30%', Array.from({ length: 19 }, (_, i) => '/work/graphics/gp' + String(i + 1).padStart(2, '0') + '.webp').concat(ORIG.posts), 'We create compelling graphic creatives that make your brand stand out and engage your audience. Our work spans industries such as B2B, automobiles, beauty, jewellery, fashion, and more. Each design is tailored to your brand, visually striking, and optimized for digital platforms.'],
          ['Creatives Reels', 'We create engaging social media reels that capture attention and tell your brand story effectively.', ['Concept &amp; script', 'Shoot &amp; edit', 'Trend-led reels'], 'play', '/work/services/reels-princecol.webp|40% 40%', Array.from({ length: 6 }, (_, i) => '/work/reels/r0' + (i + 1) + '.mp4').concat(ORIG.reels), 'We create engaging social media reels that capture attention and tell your brand story effectively. Our work spans industries such as B2B, beauty, automobiles, jewellery, real estate, education, and more. Each reel is visually captivating, shareable, and optimized for Instagram, Facebook, and other platforms.'],
          ['Ad Campaigns', 'We create and execute optimized digital ad campaigns that deliver measurable results and maximize ROI.', ['Meta ads', 'Google ads', 'Lead generation'], 'chart', '/work/services/ads-raviraj.webp|45% 50%', ['/work/services/ads-raviraj.webp', ...ORIG.ads], 'We create and execute optimized digital ad campaigns that deliver measurable results and maximize ROI. Our campaigns have driven excellent outcomes for industries such as B2B, automobiles, beauty, fashion, and more.'],
          ['3D Product Modelling', 'We provide professional 3D product modelling services that allow you to visualize your products before they are manufactured.', ['Product renders', '360° views', '3D animation'], 'cube', '/work/services/3d-arnaa.webp|50% 30%', ['/work/services/3d-arnaa.webp', ...ORIG.models], 'We provide professional 3D product modelling services that allow you to visualize your products before they are manufactured. Our expertise spans industries such as beauty, Jewellery, real estate, and more, delivering highly detailed, photorealistic 3D models.'],
          ['Virtual Reality', 'We create cutting-edge augmented reality (AR) and virtual reality (VR) solutions for real estate, allowing users to explore and interact with properties like never before.', ['VR walkthroughs', '360° tours', 'Interactive demos'], 'vr', '/work/services/vr-bathroom.webp|50% 50%', ORIG.vr, 'We create cutting-edge augmented reality (AR) and virtual reality (VR) solutions for real estate, allowing users to explore and interact with properties like never before. Our expertise includes immersive virtual tours, interactive 3D walkthroughs, and detailed 3D visualizations.']]],
        ['tags', [['More ways we help', ['WhatsApp marketing', 'Online review management', 'Email marketing', 'LinkedIn marketing', 'Strategic marketing consulting']],
                  ['Where we distribute', ['Instagram', 'Facebook', 'Google', 'LinkedIn', 'YouTube']]]],
        ['process']] },   // clients marquee and FAQ removed from Social Media

    { slug: 'production', crumb: 'Services', hero: 'none', noCta: true, pageStyle: true, eyebrow: 'Production',
      sub: 'We provide complete digital marketing solutions designed to help your business reach the right audience and achieve measurable results.',
      heroStats: [STATS.shoots, STATS.creatives, ['In-house', 'Shoot to final edit']],
      blocks: [
        ['intro', 'Overview', 'Every frame <em>tells</em> your story.',
          ['From planning the shoot to the final edit, our in-house production team creates the photos and videos your brand needs.',
           'Content that helps your business reach the right audience and achieve measurable results.'],
          ['Concept, shoot & edit in-house', 'Built for reels, ads and websites', 'Event after movies, delivered fast'], 'center'],
        ['pdShow', 'What we <em>offer</em>.', [
          ['Photo', 'Shoots', 'We offer professional photoshoots for B2B, automobile, real estate, beauty, and fashion brands', `${R2}home/production.png`, [['&#128247;', 'Product photos'], ['&#10024;', 'Brand &amp; lifestyle'], ['&#128101;', 'Team portraits']], [`${R2}home/production.png`, '/gallery/g12.jpg', '/gallery/g03.jpg', '/gallery/g02.jpg', '/gallery/g10.jpg', '/gallery/g05.jpg', ...ORIG.photos], 'We offer professional photoshoots for B2B, automobile, real estate, beauty, and fashion brands—boosting brand identity, digital presence, and engagement across all online platforms.'],
          ['Video', 'Shoots', 'We create impactful video content for B2B, automobile, real estate, beauty, and fashion brands', '/gallery/g11.jpg', [['&#127916;', 'Reels'], ['&#128226;', 'Ad films'], ['&#127909;', 'Brand videos']], ORIG.videos, 'We create impactful video content for B2B, automobile, real estate, beauty, and fashion brands—boosting visibility, engagement, and conversions across digital platforms.'],
          ['After', 'Movie', 'We craft cinematic aftermovies and event highlights for leading brands across media, automobiles, FMCG, jewellery, and more', '/gallery/g01.jpg', [['&#127881;', 'Event coverage'], ['&#9986;&#65039;', 'Highlight edits'], ['&#9889;', 'Fast delivery']], ORIG.afterMovies, 'We craft cinematic aftermovies and event highlights for leading brands across media, automobiles, FMCG, jewellery, and more—maximizing digital reach, brand storytelling, and audience engagement.'],
          ['Video', 'Reviews', 'We produce high-impact review management videos that feature authentic customer testimonials', '/gallery/g03.jpg', [['&#11088;', 'Client testimonials'], ['&#128172;', 'Video reviews'], ['&#129309;', 'Trust content']], ORIG.reviews, 'We produce high-impact review management videos that feature authentic customer testimonials—enhancing trust, boosting brand authority, and driving conversions for automobile, pharmaceutical, beauty, jewellery, healthcare, and many more.']]],
        ]},   // Behind the scenes gallery, stats band and clients marquee removed

    { slug: 'offline', crumb: 'Services', hero: 'soon', noCta: true, eyebrow: 'Offline',
      sub: 'We provide complete digital marketing solutions designed to help your business reach the right audience and achieve measurable results. Our services include WhatsApp marketing, online review management, email marketing, LinkedIn marketing, and strategic marketing consulting. Each solution is crafted to increase engagement, generate leads, enhance online reputation, and strengthen your brand presence across digital platforms.',
      soon: ['Hoardings', 'Events', 'Print', 'Activations'],
      blocks: [] },

    { slug: 'our-clients', crumb: 'Company', hero: 'compact', noCta: true, noNext: true, eyebrow: 'Our partners & brands',
      sub: 'Real estate, retail, healthcare, education and more — 170+ brands trust us with their growth.',
      blocks: [
        ['logos'], ['stories', 'video'], ['stories', 'written']] },

    { slug: 'blog', crumb: 'Resources', hero: 'compact', noCta: true, eyebrow: 'Our blogs',
      sub: 'Explore our digital marketing case studies showcasing client success, creative campaigns, and proven strategies that drive real business growth',
      blocks: [
        ['posts', [['Case study', 'The Stunning Transformation of Thordiam Jewellery: From B2B to B2C', 'November 10, 2025 · 6 min read', R2 + 'home/IMG_9746.JPG',
            'How Greens Media helped Thordiam Jewellery shift from low-margin B2B (3%) to high-impact B2C (~30%), using trust-first content, WhatsApp-led nurturing, and conversion-focused creative.',
            'https://www.greensmedia.co.in/blog/thordiam-b2b-to-b2c-transformation'],
          ['Agency', 'Greens Media — Digital Marketing Agency in Mumbai', 'November 10, 2025', R2 + 'home/marketing-ideas-share-research-planning-concept.jpg',
            'At Greens Media (formerly DreamsNama), green means growth—and that’s what we deliver. We’re a Mumbai-based partner for brands that want strategy-led, ROI-first digital marketing.', 'https://www.greensmedia.co.in/blog/greens-media-digital-marketing-agency-mumbai'],
          ['Social media', 'Reels That Sell: Short-Form Video for Local Brands', 'Coming soon', '/gallery/g04.jpg', '', ''],
          ['SEO', 'Ranking in Mumbai: A Local SEO Playbook', 'Coming soon', '/gallery/g10.jpg', '', ''],
          ['Production', 'Behind the Shoot: Planning a Brand Film', 'Coming soon', '/gallery/g06.jpg', '', ''],
          ['Performance', 'Meta Ads vs Google Ads: Where to Start', 'Coming soon', '/gallery/g12.jpg', '', ''],
          ['Branding', 'Building a Brand Locals Remember', 'Coming soon', '/gallery/g01.jpg', '', ''],
          ['Web', 'Why Your Website Loses Leads (and the Fix)', 'Coming soon', '/gallery/g02.jpg', '', ''],
          ['Content', 'A 30-Day Content Calendar for Small Businesses', 'Coming soon', '/gallery/g05.jpg', '', ''],
          ['WhatsApp', 'Turning WhatsApp Chats into Sales', 'Coming soon', '/gallery/g09.jpg', '', ''],
          ['Offline', 'Hoardings, Events & Print: Does Offline Still Work?', 'Coming soon', '/gallery/g07.jpg', '', ''],
          ['Strategy', 'How We Plan a Launch Campaign', 'Coming soon', '/gallery/g11.jpg', '', '']]],
        ['faq', FAQS]] },

    { slug: 'gallery', crumb: 'Company', hero: 'compact', noCta: true, eyebrow: 'Gallery',
      sub: 'A glimpse into some of our most beautiful memories!',
      blocks: [['gallery', 'All moments', [R2 + 'gallery/WhatsApp%20Image%202025-11-10%20at%206.53.40%20PM%20(1).jpeg', '/gallery/g01.jpg',
          R2 + 'gallery/WhatsApp%20Image%202025-11-10%20at%206.53.41%20PM.jpeg', '/gallery/g04.jpg',
          R2 + 'gallery/WhatsApp%20Image%202025-11-10%20at%206.53.40%20PM%20(2).jpeg', '/gallery/g06.jpg',
          R2 + 'gallery/WhatsApp%20Image%202025-11-10%20at%206.53.41%20PM%20(1).jpeg', '/gallery/g10.jpg',
          R2 + 'gallery/Untitled%20design%20(2).jpg', '/gallery/g02.jpg', R2 + 'gallery/Untitled%20design%20(1).jpg', '/gallery/g12.jpg']]] },

    { slug: 'career', crumb: 'Company', hero: 'none', noCta: true, eyebrow: 'Careers & programs',
      sub: 'Explore career opportunities and professional certificate programs at Greens Media.',
      blocks: [
        ['careers', 'Currently there are no openings', 'We\'re not hiring for any roles right now. You can still send us your resume—we\'ll reach out when a matching role opens up.',
          'Digital Marketing Certificate',
          'Join our hands-on Digital Marketing Certification Program, designed for students and professionals. Master social media, content strategy and real-time marketing through live projects and expert mentorship — and add industry-recognised certification to your CV.',
          ['Digital Marketing Strategy & Fundamentals', 'Social Media Marketing & Content Creation', 'Hands-on Project & Portfolio Building'], 'Coming soon']] },

    { slug: 'contact', crumb: 'Company', hero: 'compact', eyebrow: 'Contact us',
      sub: 'We’d love to hear from you. Send us a message and we’ll respond soon.',
      blocks: [['contact', ['Website Development', 'Social Media Marketing', 'Production', 'Job Openings', 'Certification Program']]] },
  ];
  // "classic" card style: faint code lines behind the title
export const CODE = [
    "campaign.launch({ budget: 50000 });",
    "  const roas = revenue / adSpend;",
    "funnel.optimise = function(lead){",
    "  cpc.lower(audience.target(lead));",
    "  return conversions.boost(lead);",
    "};",
    "seo.rank({ keyword: 'brand', pos: 1 });",
    "$reels.post({ reach: '1.2M' });",
    "  growth.scale(month, 12);",
  ];
export const SV_PAL = [['rgba(20,70,72,.55)', 'rgba(8,30,34,.72)', '#3f8f86', 'rgba(80,220,200,.25)', '#66ffe0'],
    ['rgba(70,30,100,.55)', 'rgba(28,10,44,.72)', '#7a4bb0', 'rgba(200,110,255,.25)', '#ff7ad9'],
    ['rgba(110,52,24,.55)', 'rgba(46,18,8,.72)', '#9a5a32', 'rgba(255,110,60,.22)', '#ffb36b'],
    ['rgba(100,24,40,.55)', 'rgba(40,8,16,.72)', '#a83a52', 'rgba(255,80,110,.22)', '#ff5c7a'],
    ['rgba(22,48,92,.55)', 'rgba(8,18,40,.72)', '#3f6aa8', 'rgba(80,150,255,.22)', '#7fd0ff'],
    ['rgba(24,72,44,.55)', 'rgba(8,30,18,.72)', '#3f8a5a', 'rgba(90,255,150,.2)', '#b6ff6b']];

// ---- small helpers shared by the components ----
export const pad2 = n => String(n).padStart(2, '0');
export const N = CARDS.length;
export const tel = CONTACT.phone.replace(/\s/g, '');
// "--a:1;--b:2" → { '--a': '1', '--b': '2' } for React's style prop
export const vars = str => Object.fromEntries(str.split(';').filter(Boolean).map(p => { const i = p.indexOf(':'); return [p.slice(0, i).trim(), p.slice(i + 1).trim()]; }));
export const cxs = k => vars(cxv(k));
export const LIME = { '--ca': 'rgba(62,82,10,.58)', '--cb': 'rgba(12,16,4,.8)', '--rim': '#b4d82a', '--cg': 'rgba(180,216,42,.3)', '--cs': '#c6ea3c' };
export const slugIndex = slug => DETAILS.findIndex(d => d.slug === slug);
export const SITE = { title: 'Greens Media — The Backbone of Your Growth',
  desc: 'Greens Media is a full-service digital marketing agency in Dahisar, Mumbai offering SEO, social media marketing, website development, video production and Meta & Google ads.' };
