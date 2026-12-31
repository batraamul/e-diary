/* E-Diary — Jyotish & Vastu: the words (1.26.17.40). Fetched with js/jyotishcalc.js when the page is opened.
   Every line is an encouragement with something to do; nothing here frightens, promises or asks for costly remedies. */
(function () {
  'use strict';
  const T = (window.ED.jtext = {});
  const rows = s => s.trim().split('\n').map(x => x.trim()).filter(Boolean).map(x => x.split('|').map(y => y.trim()));

  /* ---------------- the nine grahas ---------------- */
  T.PL = {
    Su: { n: 'Surya', en: 'Sun', dev: 'सूर्य', ic: '☀️', wd: 0, col: ['Orange or copper', '#e07b22'], mantra: 'ॐ घृणि सूर्याय नमः', tr: 'Om Ghrini Suryaya Namah', mean: 'I bow to Surya, the giver of light.', de: 'surya', daan: 'wheat, jaggery or a copper pot on Sunday', seva: 'Respect your father and seniors; help someone get work.', gift: 'leadership, recognition and support of people in authority', fields: 'government service, administration, leadership, medicine, power and energy' },
    Mo: { n: 'Chandra', en: 'Moon', dev: 'चन्द्र', ic: '🌙', wd: 1, col: ['White or cream', '#f4efdf'], mantra: 'ॐ सों सोमाय नमः', tr: 'Om Som Somaya Namah', mean: 'I bow to Soma, who cools and nourishes the mind.', de: 'shiva', daan: 'rice, milk or white cloth on Monday', seva: 'Care for your mother; give water to the thirsty.', gift: 'a calm mind, goodwill of people and good memory', fields: 'public service, hospitality, nursing, food, water, travel and teaching' },
    Ma: { n: 'Mangal', en: 'Mars', dev: 'मंगल', ic: '🔴', wd: 2, col: ['Red or maroon', '#a8232d'], mantra: 'ॐ अं अंगारकाय नमः', tr: 'Om Am Angarakaya Namah', mean: 'I bow to Mangal, who gives courage.', de: 'hanuman', daan: 'masoor dal, jaggery or red cloth on Tuesday', seva: 'Help brothers and soldiers’ families; donate blood if you are fit to.', gift: 'courage, energy and victory in competition', fields: 'defence, police, engineering, surgery, sports, land and construction' },
    Me: { n: 'Budh', en: 'Mercury', dev: 'बुध', ic: '💚', wd: 3, col: ['Green', '#2f8f4e'], mantra: 'ॐ बुं बुधाय नमः', tr: 'Om Bum Budhaya Namah', mean: 'I bow to Budh, who gives a clear mind and speech.', de: 'ganesh', daan: 'green moong or green vegetables on Wednesday; fodder to a cow', seva: 'Give a notebook or pen to a student; plant a sapling.', gift: 'clear speech, quick learning and good paperwork', fields: 'IT, data, accounts, writing, media, trade, teaching and communication' },
    Ju: { n: 'Guru', en: 'Jupiter', dev: 'गुरु', ic: '🟡', wd: 4, col: ['Yellow', '#e2b128'], mantra: 'ॐ बृं बृहस्पतये नमः', tr: 'Om Brim Brihaspataye Namah', mean: 'I bow to Brihaspati, the teacher of the devas.', de: 'vishnu', daan: 'chana dal, turmeric, bananas or books on Thursday', seva: 'Honour teachers; help a student with books or fees.', gift: 'growth, wisdom and the favour of teachers and selectors', fields: 'teaching, law, research, finance, advisory work and management' },
    Ve: { n: 'Shukra', en: 'Venus', dev: 'शुक्र', ic: '🤍', wd: 5, col: ['White or light pink', '#efb7c8'], mantra: 'ॐ शुं शुक्राय नमः', tr: 'Om Shum Shukraya Namah', mean: 'I bow to Shukra, who gives harmony and grace.', de: 'lakshmi', daan: 'curd, sugar, kheer or white sweets on Friday', seva: 'Respect women; keep home and workplace clean and pleasant.', gift: 'pleasant relations, comfort and good presentation', fields: 'design, arts, media, hospitality, human resources and diplomacy' },
    Sa: { n: 'Shani', en: 'Saturn', dev: 'शनि', ic: '🔵', wd: 6, col: ['Navy blue or black', '#1f2d57'], mantra: 'ॐ शं शनैश्चराय नमः', tr: 'Om Sham Shanaishcharaya Namah', mean: 'I bow to Shani, who moves slowly and is just.', de: 'shani', daan: 'black sesame, mustard oil, urad or a blanket on Saturday', seva: 'Serve workers, the elderly and the needy.', gift: 'patience, discipline and positions that last', fields: 'public service, operations, engineering, judiciary, mining and research' },
    Ra: { n: 'Rahu', en: 'Rahu', dev: 'राहु', ic: '⚫', wd: 6, col: ['Smoky grey', '#8c9098'], mantra: 'ॐ रां राहवे नमः', tr: 'Om Ram Rahave Namah', mean: 'I bow to Rahu, who opens new paths.', de: 'durga', daan: 'a blanket, coconut or urad on Saturday', seva: 'Help sanitation workers; feed birds.', gift: 'new fields, technology and distant openings', fields: 'aviation, AI, electronics, research, foreign links and new industries' },
    Ke: { n: 'Ketu', en: 'Ketu', dev: 'केतु', ic: '🟤', wd: 2, col: ['Brown or beige', '#9a7650'], mantra: 'ॐ कें केतवे नमः', tr: 'Om Kem Ketave Namah', mean: 'I bow to Ketu, who gives inner sight.', de: 'ganesh', daan: 'a multi-coloured blanket or sesame; food to street dogs', seva: 'Look after a stray dog; clean a temple.', gift: 'depth, research and inner strength', fields: 'research, coding, medicine, investigation and spiritual work' },
  };

  /* what to do — eight for each graha: title | how | the kind of day it suits */
  T.DO = {
    Su: rows(`Ask for one visible responsibility|Tell your senior which task you will own and the date you will finish it.|meet
      Make a one-page summary of your results|Five lines: what you did, how much, what changed. Keep it ready for any meeting or form.|start
      Meet the person who decides|A short, polite meeting in the first half of the day, with one request and one offer of help.|meet
      Update your service record or profile|Dates, posts, awards and training: correct, complete, with proof attached.|apply
      Speak early in one meeting|One clear point in two sentences. People remember who opens the talk.|meet
      Give credit in public|Name the people who helped you. It raises your standing as a leader.|meet
      Begin the day with Surya|Ten minutes in the morning sun, water offered facing east, the day’s three aims said aloud.|start
      Thank your father or a mentor|A call or a visit. The blessings of elders are the strongest support of Surya.|meet`),
    Mo: rows(`Sleep early before the big day|Seven hours of sleep, clothes and papers kept ready in the evening.|interview
      Write down worries with a next step|One line for each worry and one small action beside it. The mind becomes light.|start
      Keep the morning calm|No phone for the first 30 minutes, a few slow breaths, then the most important task.|start
      Listen more than you speak|In one talk, repeat the other person’s point before you give yours.|meet
      Take your mother’s blessings|Touch her feet or call her; in her absence remember her and serve an elderly woman.|start
      Reply kindly and on the same day|Quick, warm replies build the goodwill that brings opportunities.|meet
      Eat fresh food at fixed times|Simple meals and enough water keep the mind steady for work and study.|exam
      Note what people praise in you|Three things others thank you for: use them in your CV and interview.|interview`),
    Ma: rows(`Do the hardest task first|Before ten in the morning, for 45 minutes, with the phone away.|start
      Apply on the first day, not the last|Early forms leave time for corrections. Set your own last date five days before.|apply
      Walk or exercise for 30 minutes|Energy used well becomes courage in the interview room.|exam
      Take one bold step|The call, the request or the form you have been postponing: do it on the marked day.|apply
      Solve one old problem fully|Finish one pending issue from start to end instead of touching five.|start
      Practise under a clock|Answer ten questions or one paper with a timer, then correct it.|exam
      Keep calm words in strong moments|Take one breath before you answer. Strength shows in calmness.|meet
      Support a colleague or a junior|Help given freely now returns when you compete.|meet`),
    Me: rows(`Rewrite the top of your CV in numbers|What you did, how much, what changed: three lines that can be read in ten seconds.|apply
      Send two follow-up messages|Short and polite: the date you applied, your interest, one useful line about you.|apply
      Practise answers aloud for 15 minutes|Record yourself on the phone, listen once, improve one sentence.|interview
      Clear small papers in one hour|Forms, mails, bills and signatures, all in one sitting.|apply
      Learn one useful digital skill|A short lesson a day: a tool, a formula, an AI assistant for your own work.|exam
      Write one page|A note, a section of a paper, an article: written work brings recognition.|start
      Read the notice like a checklist|Mark each condition and put your proof beside it.|apply
      Make your introduction 60 seconds long|Who you are, what you do best, why this role. Say it ten times.|interview`),
    Ju: rows(`Ask a senior for guidance|One question, fifteen minutes. Thank them, and tell them later what you did with the advice.|meet
      Finish one certificate or chapter|Completed learning gives confidence and one more line for your CV.|exam
      Teach one thing to someone|Explaining makes your own knowledge ready for the panel.|interview
      Collect your documents in one folder|Degrees, experience, awards and ID: scanned, named and ready to send.|apply
      Write your aim for one year|One sentence with a date. Read it every Thursday.|start
      Choose two referees and ask them|Share your CV and the role, so that they can speak well of you.|meet
      Read ten pages a day|From your subject or a wise book; it shows in the way you speak.|exam
      Give knowledge|Help a student with books, fees or time: vidya daan pleases Guru.|start`),
    Ve: rows(`Improve how your work looks|Clean format, one font, a good photo, correct spelling. A neat file is read first.|apply
      Repair one work relation|A cup of tea and an honest good word can reopen a door.|meet
      Keep your interview clothes ready|Ironed, comfortable and sober; try them once with the shoes.|interview
      Thank someone in writing|Two lines to a person who helped you this month.|meet
      Make your desk pleasant|A clear table, a small plant and good light from the east or north.|start
      Say yes to one invitation|A seminar, a function or a talk: meet three new people.|meet
      Give one evening to the family|Peace at home supports growth outside.|start
      Tell your work as a story|Problem, action, result: people remember stories more than lists.|interview`),
    Sa: rows(`Finish the oldest pending work first|One old file closed removes more weight than ten new ones opened.|start
      Fix a daily 45-minute slot|Same time, same place, six days a week. This is how big exams and promotions are won.|exam
      Keep a weekly record of your work|Ten minutes a week: tasks done, numbers, proofs. It becomes your appraisal.|apply
      Respect those who serve|Thank the guard, the driver and the cleaner by name. Shani blesses those who respect work.|meet
      Be ten minutes early everywhere|Punctuality is noticed before talent.|interview
      Plan the next 90 days|Three results, each with a date and its first small step.|start
      Follow the proper channel|Correct form, correct officer, a copy kept. Clean paperwork moves quickly.|apply
      Say no to one time-waster|Give that hour to your main aim.|start`),
    Ra: rows(`Try one new channel|A new portal, a conference, a professional network, an opening in another city or country.|apply
      Learn one new technology|AI, data, a software or an instrument that few around you know.|exam
      Check before you trust|Genuine recruiters never ask for money. Verify the sender and the website before sharing papers.|apply
      Think bigger than your present post|Write the role you want in five years and study the path of one person who holds it.|start
      Show your work outside your office|A post, a paper or a talk, so that new people can find you.|start
      Choose one idea and finish it|Many ideas come now; one finished idea is worth ten started ones.|start
      Meet someone from a different field|New fields bring new openings.|meet
      Keep screens away before sleep|One quiet hour at night, and you will see your chances clearly in the morning.|exam`),
    Ke: rows(`Go deep for one hour|One topic, no interruptions: depth makes you the expert.|exam
      Clean your desk, mail and phone|Remove what is old. New work needs space.|start
      Sit in silent dhyan for ten minutes|Back straight, watch the breath. Answers come by themselves.|interview
      Let go of one old hurt|Forgive quietly; the energy returns to your own growth.|meet
      Check the fine details|Names, dates, signatures and page numbers. Precision is your strength now.|apply
      Work quietly, announce later|Finish first, then show the result.|start
      Use the lessons of the last attempt|Write three things it taught you and use them in the next one.|interview
      Do a small act of seva|Feed a street dog or clean a corner of a temple; it steadies the mind.|start`),
  };

  /* advice that needs an employer, and advice about selection: left out for those whom it does not suit */
  T.JOBONLY = /your senior|appraisal|present post|your office|colleague|one meeting|as a leader|work relation/; T.CVONLY = /\bCV\b|interview|recruiter|appraisal|panel|promotions|answers aloud|this role|you applied|big day/;
  T.NOJOB = /Clean format|Degrees, experience|the notice|proper channel|your own work\.|last attempt|Early forms|weekly record/; T.LIGHT = 'Do the main work in the best hours and keep the evening light.';
  T.ACAREER = 'Your work is noticed. Show your best and ask for the next step.';

  /* for children and school students */
  T.KID = rows(`Study at the same time each day|Forty minutes, a ten-minute break, then one more round.|exam
    Explain one lesson to a parent|If you can teach it, you have learnt it.|exam
    Pack the school bag at night|The morning becomes calm and nothing is forgotten.|start
    Play outside for an hour|Sport makes the body strong and the mind fresh.|start
    Ask one question in class|Asking shows courage, and teachers like it.|meet
    Read ten pages|A story, a biography or a science book.|exam
    Write neatly for ten minutes|Good handwriting brings easy marks.|exam
    Help at home with one task|Set the table, water the plants, fold the clothes.|start
    Learn one shloka or prayer|Say it with folded hands before you study.|start
    Make a one-page summary of a chapter|Colours, arrows and small pictures help you remember.|exam
    Solve five questions with a clock|Then correct them yourself.|exam
    Keep the study table clean|Face east or north, in good light, with the phone in another room.|start
    Thank a teacher|A smile and two honest words.|meet
    Practise your talent for twenty minutes|Music, drawing, coding or sport: a little every day.|start
    Sleep on time|Eight to nine hours of sleep make learning easy.|start
    Touch the feet of elders in the morning|Their blessings start the day well.|meet`);
  T.KIDF = { Su: 'drama, speaking on stage, leading a team and social science', Mo: 'stories, music, swimming, cooking and nature', Ma: 'sports, robotics, science experiments and martial arts', Me: 'maths, coding, writing, languages and puzzles', Ju: 'reading, history, Sanskrit, debate and helping friends to learn', Ve: 'drawing, music, dance, design and photography', Sa: 'model making, gardening, chess and long projects', Ra: 'computers, aeroplane models, electronics and foreign languages', Ke: 'astronomy, puzzles, yoga and small research projects' };
  T.KJU = [null, 'A new cycle begins: choose one skill to grow for years.', 'Words and marks improve: read aloud and speak well.', 'Your own effort opens doors: try a short course or a competition.', 'Home is a happy place to study.', 'One of the best times for study, ideas and tests.', 'Regular practice brings steady progress.', 'Friends and group study help.', 'Good for revision and deep reading.', 'Teachers and good fortune support you.', 'Duties at school bring respect.', 'Rewards for past effort arrive.', 'Quiet reading, prayer and helping others bring peace.'];
  T.KSA = [null, 'A fixed timetable makes you strong.', 'Save a little pocket money and speak politely.', 'Courage and hard work win: take up a big task.', 'A clean study corner and a fixed bedtime help.', 'Serious study brings lasting results.', 'Competition is your friend: practise daily.', 'Patience with friends makes friendships strong.', 'Slow, careful revision works best.', 'Elders and long study guide you.', 'Small daily work builds a big result.', 'Your steady work is rewarded.', 'Early to bed and early to rise: a new cycle is being prepared.'];
  T.KING = { Me: ['Budh helps words and numbers: good for tests.', 'Read twice before you answer.'], Ve: ['Good for music, art and friendship.', 'Keep your things neat and speak sweetly.'], Ma: ['Energy is high: sport and practice.', 'Keep calm, sleep on time and play safely.'], Ra: ['Learn something new about computers or space.', 'Finish one thing before you start the next.'] };
  T.KSUN = [null, 'You shine with confidence: speak up in class.', 'Speak sweetly and keep your things in order.', 'A brave month: take part in a competition.', 'Enjoy time with the family and set up your study corner.', 'Ideas flow: drawing, science, music and stories.', 'Very good for tests: a little practice every day.', 'Friends help: study together.', 'Revise quietly what was left behind.', 'Teachers and elders guide you well.', 'Your work is noticed: show your best project.', 'Rewards and happy news: share them.', 'Rest well, sleep on time and plan the next goal.'];
  T.HOUSE = [null, 'Self', 'Income and speech', 'Effort and courage', 'Home and peace', 'Study and ideas', 'Service and competition', 'Partners and public', 'Research and change', 'Fortune and teachers', 'Career', 'Gains', 'Distant places and rest'];
  T.PREP = { interview: 'Keep the call letter, ID, originals and two sets of copies in one folder the evening before.', apply: 'Check the name, date and attachments twice, and save the receipt.', exam: 'Keep the admit card, ID and two pens ready, and reach 45 minutes early.', meet: 'Carry a one-page note: one request and one offer of help.', join: 'Read every page before you sign, and keep a copy.', start: 'Finish the first small step on this very day.' };
  T.CALM = 'A calm day. If the date is fixed, go with confidence: the steps below support you. If you can choose, take one of the best dates below.';
  T.SAY = [null, 'A day for extra preparation. If the date is fixed, go with confidence: the steps below support you.', 'A good day. Use the best hours and the small steps below.', 'A very good day. Go ahead.', 'An excellent day. Go ahead with full confidence.'];

  /* the Sun through the twelve houses from the birth Moon: the theme of about a month — title | what it brings | what to do */
  T.SUN = [null].concat(rows(`Step forward with confidence|Surya lights up your own sign. People notice you more, so your words and appearance count.|Choose one aim for the month and tell it to the people who can help.
    Strengthen your base|Attention moves to income, family and speech. It is a good time to put papers and savings in order.|Make a simple budget, update your documents and speak gently: you will be heard.
    Courage brings results|One of the best months for effort, applications, calls and short travel. Your initiative is supported.|Apply, call and follow up: start the three things you have been waiting to start.
    Build from home|Focus on home, comfort and inner calm. Quiet preparation now becomes success next month.|Set up a good work or study corner and finish the preparation that is pending.
    Ideas and learning|Creativity, study and advice are favoured. Your ideas deserve to be written down and shown.|Finish one course, paper or plan, and spend good time with children or students.
    Win the competition|Very good for exams, selection, clearing dues and settling disputes. Discipline gives victory.|Put your main exam or interview work here and close old files one by one.
    Partnership and public image|Other people play a larger role. Cooperation and polite negotiation bring gains.|Meet people, agree on terms in writing and share the credit.
    Go deep and renew|A month for research, correction and quiet improvement. What you repair now stays repaired.|Review your papers, routine and skills; keep the big launch for the next weeks.
    Guidance and good fortune|Elders, teachers and faith support you. Learning and travel for knowledge are favoured.|Take advice from a mentor, visit a temple and ask for a recommendation.
    Career in the spotlight|The strongest month for work. Seniors see your results, and responsibility comes to you.|Ask, present and apply: put your best work before the right people.
    Gains and fulfilment|The results of past effort arrive: income, approvals and helpful friends.|Collect what is due, renew your contacts and set the next, bigger aim.
    Plan, rest and give|A month to close accounts, plan quietly and help others. It prepares a fresh cycle.|Finish what is open, sleep well and write the plan for the next twelve months.`));
  T.JUP = [null].concat(rows(`A new cycle of growth|Guru is in your own sign: a twelve-year cycle begins. Choose your direction with care and learn something new.
    Growth in income and respect|Speech, savings and family support improve. Good for salary talks, teaching and advisory work.
    Growth by your own effort|Writing, new skills, short courses and contacts open the doors now.
    Growth from the roots|Home, property, study and peace of mind are in focus. A strong base carries the career.
    Wisdom and recognition|A fortunate phase for study, ideas, publication and selection. Show what you know.
    Growth through service|Jobs, service and competition get attention. Regular work and good habits bring steady progress.
    Support from others|Helpful people, agreements and public goodwill. Interviews and meetings are supported.
    Hidden knowledge|Good for research, revision and deep study. Quiet work now is the base of the next good year.
    Blessings of fortune|One of the best phases: teachers, luck, higher study and travel support you. Aim for the bigger role.
    Respect through duty|Work increases, and so does your standing. Do it neatly, keep proofs, and Guru rewards sincere duty.
    Harvest|A very good phase for income, promotion, selection and fulfilled wishes. Ask for more and plan well.
    Give and prepare|Good for foreign links, research, charity and sadhana. What you spend on learning returns many times.`));
  T.SAT = [null].concat(rows(`Shani in your own sign (middle of Sade Sati)|A training phase in which many people build their strongest career. Steady routine and honest work give lasting results.
    Shani settles money and speech (last part of Sade Sati)|The effort of the past years settles into results. Save regularly and speak briefly.
    Shani gives courage|One of Shani’s best places: effort, competition and long plans succeed. Take up the big task.
    Shani builds the foundation|Home, property and balance. A fixed routine turns pressure into progress.
    Shani deepens the mind|Serious study, planning and patience with children and juniors bring results.
    Shani clears the way|One of Shani’s best places: strength in competition, freedom from old problems, a firm place in service.
    Shani in partnership|Commitments and contracts ask for patience. Put things in writing, and they last long.
    Shani teaches depth|A phase for research, correction and simple living. Slow, careful steps are sure steps; Saturday seva helps.
    Shani and dharma|Faith, elders and long study ask for time. Your discipline becomes your fortune.
    Shani in the house of karma|More responsibility and more visibility. Clean, patient work now gives a position that stays.
    Shani rewards|One of Shani’s best places: steady income, recognition and the fruit of long effort.
    Shani prepares a new cycle (first part of Sade Sati)|Plan expenses, sleep on time and finish old work. A good base now makes the next years strong.`));
  T.MAR = [null, 'Energy is high: exercise daily and speak softly.', 'Put your energy into earning and saving; keep words sweet.', 'Excellent for bold steps, applications and sports.', 'Repair and organise the home; drive calmly.', 'Compete with a smile and give children time.', 'Excellent for exams, competition and clearing dues.', 'Use energy in teamwork; let others finish speaking.', 'Go slowly and carefully; check tools, papers and routes.', 'Act on good advice; a short pilgrimage helps.', 'A strong push at work: lead, and share the load.', 'Excellent for gains, approvals and new friends.', 'Plan quietly, sleep well and finish old tasks.'];
  T.MOON = [null, 'You feel like yourself: good for personal decisions and self-care.', 'Look after money, family and food.', 'Courage is high: call, write and apply.', 'Slow down a little: home, rest and preparation.', 'Good for study, ideas and children.', 'Good for competition, routine work and health.', 'Good for meetings and agreements.', 'The Moon asks for a calm pace: revise, check papers and do a short pooja.', 'Take advice; a good day for temple and learning.', 'Career day: meet seniors and show results.', 'A day of gains: ask, collect and celebrate.', 'Finish, rest and plan; give something to someone.'];
  T.TARA = [null, ['Janma', 'your own star: keep it simple and steady'], ['Sampat', 'the star of wealth: good for gains'], ['Vipat', 'go step by step and check twice'], ['Kshema', 'the star of well-being: comfortable progress'], ['Pratyari', 'be patient and polite; prepare more'], ['Sadhaka', 'the star of achievement: best for results'], ['Naidhana', 'a day for rest, revision and prayer'], ['Mitra', 'the friendly star: people help'], ['Parama Mitra', 'the best friend’s star: support comes easily']];

  /* the running dasha: title | work | selection | what strengthens it */
  T.DASHA = (() => { const o = {}; rows(`Su|A period of identity and authority|Leadership, government links and recognition grow. Stand for your work with confidence.|Good for government posts, leadership roles and interviews where presence matters.|Offer water to the rising Sun, keep your word to seniors and take charge of one visible task.
    Mo|A period of people and care|Public dealing, teamwork and travel bring growth. Your calm nature becomes your strength.|Good for roles with people: teaching, health, hospitality and public service.|Keep regular sleep, respect your mother and let goodwill open the doors.
    Ma|A period of action|Energy, technical work, property and leadership in the field are favoured.|Good for defence, police, engineering, surgery, sports and every kind of competition.|Exercise daily, finish one hard task each day and keep your words soft.
    Ra|A period of expansion|New technology, unusual roles, distant links and sudden openings. Think big and stay grounded.|Good for new fields: aviation, AI, electronics, research and posts away from the birthplace.|Choose one aim at a time, verify every offer and worship Maa Durga.
    Ju|A period of growth and wisdom|Teachers, learning, respect and fair rewards. Advisory and senior roles come closer.|Good for selection boards, teaching, law, research, finance and management.|Learn and teach, respect your guru, and keep Thursday for Vishnu and for giving.
    Sa|A period of solid building|Long projects, public service and responsibility: slow at first, then very stable.|Good for government service, operations, engineering, judiciary and posts won by steady preparation.|Fix a routine, keep records, respect workers and elders, and light a diya on Saturday.
    Me|A period of skill and communication|Writing, technology, accounts, trade and networking bring progress.|Good for written exams, IT, data, teaching, media and interviews.|Practise speaking and writing daily, keep papers in order and worship Ganesh ji on Wednesday.
    Ke|A period of depth|Research, specialisation and inner strength. You become the person who knows one thing best.|Good for research, coding, medicine, investigation and expert technical posts.|Simplify, study deeply, meditate and worship Ganesh ji.
    Ve|A period of harmony and comfort|Relations, presentation, creative work and comforts grow. People like working with you.|Good for design, management, human resources, media, hospitality and diplomacy.|Keep your appearance and words graceful, respect women and worship Lakshmi ji on Friday.`).forEach(r => { o[r[0]] = { t: r[1], w: r[2], s: r[3], d: r[4] }; }); return o; })();

  /* the chart */
  T.SIGN = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  T.LAG = ['a quick start, courage and leadership', 'patience, steadiness and a sense of value', 'a quick mind, good speech and many skills', 'care, memory and a feeling for people', 'confidence, generosity and command', 'precision, analysis and service', 'balance, fairness and diplomacy', 'depth, determination and research', 'vision, ethics and teaching', 'discipline, planning and endurance', 'new ideas, technology and a wide network', 'imagination, kindness and intuition'];
  T.NAKG = ['quick help and fresh starts', 'the strength to carry responsibility', 'sharp judgement', 'growth and attraction', 'curiosity and search', 'brilliance after the storm', 'coming back stronger', 'nourishing and guiding others', 'deep insight', 'dignity and heritage', 'charm and creativity', 'reliable support and agreements', 'skilled hands', 'design and brilliance', 'independence and trade', 'focus on the goal', 'friendship and teamwork', 'seniority and protection', 'going to the root of things', 'the spirit to win', 'lasting victory', 'listening and learning', 'rhythm, wealth and teamwork', 'healing and research', 'high ideals', 'calm depth', 'safe journeys and care'];
  T.TEN = { Su: 'You grow when you lead and when your name is on the work.', Mo: 'You grow when you serve people and hold the team together.', Ma: 'You grow by action: technical, field and time-bound work suits you.', Me: 'You grow through words, numbers and quick learning.', Ju: 'You grow through knowledge, fairness and guiding others.', Ve: 'You grow through good relations, design sense and quality.', Sa: 'You grow through patience, systems and long projects.' };
  T.IN10 = { Su: 'Surya in the 10th gives authority and government links.', Mo: 'Chandra in the 10th gives public goodwill.', Ma: 'Mangal in the 10th gives drive and command.', Me: 'Budh in the 10th gives skill in speech, writing and business.', Ju: 'Guru in the 10th gives respect and the power to advise.', Ve: 'Shukra in the 10th gives charm and creative success.', Sa: 'Shani in the 10th gives a steady rise and a lasting position.', Ra: 'Rahu in the 10th gives ambition and success in modern fields.', Ke: 'Ketu in the 10th gives expert, research-minded work.' };
  T.YOGA = (() => { const o = {}; rows(`yogakaraka|Yogakaraka|{p} rules both fortune and career in your chart. Its days and periods lift you.
    dharmakarma|Dharma-Karmadhipati Yoga|The lords of fortune (9th) and career (10th) work together: a classic sign of rise through good work.
    raja|Raja Yoga|{p} join a house of action with a house of fortune: support for position and respect.
    ruchaka|Ruchaka Yoga|Strong Mangal: courage, command and technical success.
    bhadra|Bhadra Yoga|Strong Budh: intellect, speech and business sense.
    hamsa|Hamsa Yoga|Strong Guru: wisdom, respect and good character.
    malavya|Malavya Yoga|Strong Shukra: grace, comforts and creative success.
    shasha|Shasha Yoga|Strong Shani: authority through discipline and long service.
    gajakesari|Gajakesari Yoga|Guru in an angle from Chandra: a good name, wise speech and helpful people.
    budhaditya|Budhaditya Yoga|Surya and Budh together: a sharp mind, and skill in administration and speech.
    chandramangal|Chandra-Mangal Yoga|Feeling and drive together: enterprise and earning power.
    amala|Amala Yoga|{p} in the house of karma: a clean name and respected work.
    tenth|Strong house of karma|{p} in the 10th gives drive for position and responsibility.
    upachaya|Houses of growth|{p} in the 3rd, 6th or 11th: you grow stronger in competition, and results improve with age.
    dhana|Dhana Yoga|The lords of income and fortune are linked: savings grow with steady effort.
    saraswati|Saraswati Yoga|Guru, Shukra and Budh are well placed: learning, writing and teaching shine.
    vipareet|Vipareeta Raja Yoga|You rise out of difficult situations: pressure turns into progress.
    neechabhanga|Neecha Bhanga Yoga|{p} gains strength after an early struggle: success that comes later and stays.
    gains|Gains above effort|The house of gains has more Ashtakavarga points than the house of work: rewards tend to exceed the effort.`).forEach(r => { o[r[0]] = [r[1], r[2]]; }); return o; })();

  /* ---------------- numbers ---------------- */
  T.NUM = [null].concat(rows(`Leader: independent and original|Responsibility, administration and projects that carry your own name.
    Friend: gentle, imaginative and good with people|Teamwork, care, public dealing and creative work.
    Guide: wise, disciplined and respected|Teaching, advising, law, research and management.
    Builder: original, practical and hard-working|Technology, systems, engineering and new methods.
    Messenger: quick, adaptable and a good speaker|Communication, trade, IT, media and travel.
    Caretaker: warm, responsible and artistic|Design, hospitality, health, human resources and family business.
    Seeker: thoughtful, intuitive and research-minded|Research, analysis, writing and spiritual work.
    Achiever: patient, serious and strong in the long run|Government, finance, law, operations and large organisations.
    Warrior: brave, energetic and helpful|Defence, engineering, sports, medicine and social work.`));
  T.PY = [null].concat(rows(`New beginnings|Plant seeds: a new role, a new skill, a new plan. What you start this year sets the next nine.
    Patience and partnership|Cooperate, listen and build relations. Quiet support grows into real chances.
    Expression and growth|Speak, write, learn and be seen. Good for exams, publications and new contacts.
    A strong foundation|Work, order and good habits. The steady effort of this year becomes next year’s change.
    Change and movement|New places, roles and people. Say yes to good change and stay organised.
    Home and responsibility|Family, service and beauty. Care for others, and you are trusted with more.
    Study and inner strength|Research, certificates and sadhana. Depth now brings respect later.
    Power and reward|Career, money and authority. Ask for the position you have earned.
    Completion|Finish, forgive and give. Closing old chapters makes room for a new cycle.`));
  T.PM = [null, 'a month to start', 'a month to cooperate and be patient', 'a month to speak, write and learn', 'a month to organise and work steadily', 'a month to move, meet and change', 'a month to care for home and team', 'a month to study and reflect', 'a month to ask and achieve', 'a month to finish and give'];
  T.LO = [null, ['Surya · career and communication', 'Speak a little each day, and offer water to the rising Sun.'], ['Chandra · feelings and partnership', 'Listen to people and keep a glass of water by your bed.'], ['Guru · planning and memory', 'Read daily and use a planner.'], ['Rahu · order and discipline', 'Keep a fixed timetable and a tidy cupboard.'], ['Budh · balance of the whole grid', 'Keep one green plant on your desk and finish what you start.'], ['Shukra · comfort and support', 'Keep good company and a clean, pleasant room.'], ['Ketu · faith and learning by experience', 'Ten minutes of dhyan a day.'], ['Shani · detail and money sense', 'Write down expenses and check papers twice.'], ['Mangal · energy and recognition', 'Exercise, and help someone every week.']];

  /* ---------------- where the person stands, and what they want ---------------- */
  T.STAGE = [['job', 'In a job'], ['look', 'Looking for a job'], ['prep', 'Preparing for an exam or recruitment'], ['student', 'Student'], ['own', 'Own business or practice'], ['home', 'Home, retired or other']];
  T.FIELD = (() => { const o = {}; rows(`gov|Government service|Su Sa|Keep your service book, appraisals and training certificates updated and scanned.|Read one new rule or circular a week and explain it to a colleague.
    def|Defence and security|Ma Su|Keep fitness, medical papers and course records ready for the next board.|Write your achievements in plain, unclassified words for the CV.
    eng|Engineering and technology|Ma Sa|Keep photographs, drawings and numbers of each project you complete.|Learn one new standard or software this month.
    sci|Science and research|Ke Ju|Give one fixed hour a day to your main paper or experiment.|Keep one updated page of your papers, patents and projects.
    it|IT, data and AI|Me Ra|Put one small project where recruiters can see it.|Practise one problem a day and one larger topic a week.
    med|Medicine and health|Su Mo|Log your cases, courses and credits every week.|Rest well after duty; a calm professional is trusted.
    teach|Teaching and training|Ju Me|Record one good lesson and collect feedback from students.|Write one worksheet or article that others can use.
    law|Law and judiciary|Ju Sa|Note one judgment a week in five lines.|Keep every date and document in one calendar.
    fin|Finance, banking and accounts|Me Ju|Close your accounts every week and keep the proofs.|Learn one new tool for analysis or reporting.
    mgmt|Management and administration|Su Ve|Give each team member one clear result for the week.|Meet one person outside your own department.
    art|Arts, media and design|Ve Mo|Show one new piece of work every week.|Keep a neat portfolio of your ten best works.
    biz|Business and trade|Me Ve|Call five customers and thank them.|Check the cash flow once a week.
    other|Something else|Ju Me|Write down what you do best and tell three people.|Learn one skill that raises your value.`).forEach(r => { o[r[0]] = { n: r[1], lead: r[2].split(' '), do: [r[3], r[4]] }; }); return o; })();
  const goal = (n, ic, lead, de, areas, steps) => ({ n, ic, lead: lead.split(' '), de: de.split(' '), area: areas, steps: rows(steps) });
  T.GOAL = {
    promo: goal('Promotion', '📈', 'Su Sa Ju', 'surya vishnu shani', 'career', `List your results of the last 12 months|Work done, numbers, savings, awards and letters of thanks, on one page.|start|3
      Know the rules of your promotion|Eligibility, years of service, appraisals and training needed. Read the latest order yourself.|exam|7
      Meet your reporting officer|Ask: “What should I show in the next three months to be ready?”|meet|14
      Take one visible project|Choose a problem that matters to your seniors and finish it by a date.|start|21
      Keep your appraisal ready early|Write the self-appraisal points with proof before the due date.|apply|30
      Train your second in line|A person who can be replaced can be promoted.|meet|45`),
    job: goal('New job', '💼', 'Me Ju Su', 'ganesh hanuman surya', 'jobs', `Choose three exact roles|Write the post, the organisation and why you fit. Focus brings calls.|start|2
      Make one strong CV and one short covering note|Two pages, results first, with the words used in the notice.|apply|5
      Apply to five good openings|Quality over number; check each form twice.|apply|10
      Tell ten people|Friends, seniors and old colleagues: many openings travel by word of mouth.|meet|14
      Prepare twenty questions|Speak the answers aloud and keep three stories of your best work.|interview|18
      Follow up after seven days|One polite message for each application.|apply|24`),
    govt: goal('Government recruitment', '🏛️', 'Su Sa Ju', 'surya hanuman ganesh', 'jobs', `Read the notification fully|Age, qualification, experience, fee and last date: make a checklist from it.|exam|2
      Make the document set|Certificates in the asked format, photograph, signature and NOC if you are in service, all scanned.|apply|5
      Fill the form well before the last date|Match name and dates with your certificates; save the form and the fee receipt.|apply|9
      Fix a daily study slot|Divide the syllabus by days and solve one old paper every week.|exam|10
      Revise and test|Short notes, one mock test a week, every mistake corrected.|exam|25
      Prepare for the interview or document check|Originals in order, two sets of copies, your subject and service in simple words.|interview|40`),
    depu: goal('Deputation or transfer', '🧭', 'Ju Sa Ra', 'ganesh vishnu shani', 'jobs', `Check eligibility line by line|Pay level, years in the grade, age on the closing date and desirable experience.|exam|2
      Get your papers moving|The application in the given format through proper channel, with a request for cadre, vigilance and integrity certificates.|apply|4
      Keep your recent appraisals ready|Attested copies of the last few years are usually asked for; request them early.|apply|7
      Write half a page: “What I bring”|Link your experience to each duty in the notice.|start|9
      Speak to your controlling officer|Explain the benefit to the office and offer a smooth handover.|meet|12
      Send an advance copy if the notice allows it|Then follow the file every week, politely.|apply|15
      Prepare for the selection committee|Your three best results, the new organisation’s mission and your first 100 days.|interview|25`),
    inter: goal('Interview success', '🎤', 'Me Ju Su', 'ganesh saraswati hanuman', 'jobs', `Learn what the panel needs|Read the role, the organisation’s last annual report and two recent news items.|exam|2
      Make a 60-second introduction|Who you are, your best result, why this role. Practise it ten times.|interview|3
      Prepare three stories|Problem, action, result: one of teamwork, one of difficulty, one of success.|interview|5
      Give one mock interview|With a senior or on video. Correct two things only.|interview|8
      Keep papers and clothes ready|Two days before, in one folder and on one hanger.|start|10
      Send a thank-you note|Two lines on the same evening.|apply|14`),
    exam: goal('Success in an exam', '📝', 'Me Ju Mo', 'saraswati ganesh hanuman', 'learn', `Divide the syllabus by days|Keep the last fifth of the time only for revision.|start|1
      Study at the same time every day|Early morning, facing east or north, is the traditional best.|exam|2
      Solve one old paper each week|With a clock; correct it the same day.|exam|6
      Make short notes|One page for each chapter; read them before sleep.|exam|9
      Keep sleep, water and light food regular|The mind remembers when the body is rested.|start|10
      Plan the route to the centre|Keep the admit card, ID and pens ready two days before.|start|20`),
    fame: goal('Recognition: papers, awards, projects', '🏅', 'Ju Su Me', 'saraswati surya vishnu', 'career', `Pick one piece of work to show|The one with the clearest result.|start|2
      Write one page a day|A paper, a report or a note grows by small steps.|start|4
      Ask one expert to read it|Thank them and use the comments.|meet|14
      Submit it to the right place|A journal, an award or a conference that fits; read its rules.|apply|25
      Share it|A talk in your office, a post, a mail to ten colleagues.|meet|32`),
    biz: goal('Growth of business', '🛍️', 'Me Ve Ju', 'lakshmi ganesh vishnu', 'money', `Say what you offer in one line|And who needs it most.|start|1
      Talk to ten customers|Ask what they would like you to improve.|meet|6
      Put the accounts in order|Income, expenses and dues on one sheet, every week.|apply|8
      Improve one product or service|Small, visible and this month.|start|14
      Collect dues and thank buyers|A polite call works better than three messages.|meet|18
      Open something new on a good day|A new counter, product or page on a marked day.|start|25`),
    peace: goal('Peace and balance at work', '🌿', 'Mo Ju Ve', 'shiva vishnu hanuman', 'energy', `List what drains you and what helps you|Reduce one, increase one.|start|1
      Walk for twenty minutes a day|Without the phone.|start|2
      Fix an end time for work|Three days a week to begin with.|start|3
      Clear the backlog in small slots|Thirty minutes a day, the oldest first.|start|5
      Talk to one person honestly|Calm words and one request.|meet|6
      Keep one evening free|Family, music or satsang.|start|7`),
    family: goal('Health, family and a happy routine', '🏡', 'Mo Ju Ve', 'shiva vishnu lakshmi', 'energy', `Walk for twenty minutes a day|At a fixed time, with a friend if possible.|start|1
      Fix a quiet time for pooja or dhyan|Ten minutes, the same place and the same hour.|start|2
      Keep papers and medicines in one place|Bank, pension, insurance and prescriptions in one folder; tell one more person where it is.|apply|4
      Call one old friend every week|Company keeps the mind young.|meet|6
      Learn or teach one thing|A recipe, a craft, a phone skill, or a story for the children.|start|9
      Plan one happy family day|A temple, a park or a meal together.|meet|12`),
    study: goal('Good studies and talents', '🎒', 'Me Ju Mo', 'saraswati ganesh surya', 'learn', `Make a simple timetable|Three subjects a day, short breaks and play every day.|start|1
      Keep a clean study table|Facing east or north, in good light, with no phone on it.|start|2
      Ask every doubt|Write doubts in one notebook and clear them each week with a teacher.|meet|5
      Take a small test every week|Note the marks and correct the mistakes.|exam|7
      Learn one skill you love|Music, sport, coding or art: talents grow with joy.|start|10
      Thank your teachers|Respect brings the blessings of Guru and Saraswati ji.|meet|12`),
  };

  /* what each kind of day is called, and what to say about it */
  T.PUR = { interview: ['Interview', '🎤', 'interviews'], apply: ['Apply or send a form', '📨', 'applications'], exam: ['Exam or test', '📝', 'exams'], meet: ['Meet a senior', '🤝', 'meetings'], join: ['Join, sign or take charge', '🖊️', 'joining and signing'], start: ['Start or submit something', '🚀', 'beginnings'] };
  T.LEVEL = [null, 'Prepare', 'Good', 'Very good', 'Excellent'];
  T.STR = [null, 'Prepare', 'Build', 'Good', 'Strong', 'Best'];
  T.AREA = { career: ['Career', '🏢'], jobs: ['Recruitment', '🎯'], money: ['Money', '💰'], learn: ['Learning', '📚'], people: ['People and home', '🏡'], energy: ['Energy and mind', '⚡'] };
  /* for each area: a line when it is strong | when it is steady */
  T.ALINE = (() => { const o = {}; rows(`career|Seniors are ready to listen. Show results and ask for the next step.|Do your work neatly and collect proofs; they are your ladder for the next strong phase.
    jobs|Apply, appear and follow up now. Your chances of being noticed are at their best.|Prepare papers, practise answers and choose the right openings; be ready before the door opens.
    money|Good for money talks, collecting dues and useful purchases.|Keep a simple budget and save a fixed amount first.
    learn|Concentration is good. Finish a course, paper or chapter.|Study in short, regular slots and revise what you know.
    people|Goodwill is high. Meet, thank and reconcile.|Listen with patience and give time to the family.
    energy|Energy is good. Exercise, start early and take the lead.|Sleep on time, walk daily and keep one evening free.`).forEach(r => { o[r[0]] = [r[1], r[2]]; }); return o; })();
  T.HEAD = {
    career: ['A time to be seen', 'Let your work speak', 'Take the front seat', 'Responsibility suits you'], jobs: ['Doors open to those who knock', 'Apply, appear, follow up', 'Your name can be on the list', 'Ready for selection'],
    money: ['Order brings plenty', 'Good value for good work', 'Save, ask and grow'], learn: ['Sharpen the tool', 'Knowledge is your strength', 'Learn, write, share'], people: ['Good words open good doors', 'Goodwill is your capital', 'Together you move faster'], energy: ['A steady mind, a strong step', 'Start early, finish happy', 'Your energy leads the way'],
  };

  /* ---------------- season and weather ---------------- */
  T.RITU = rows(`Vasant · spring|Light food, early rising and brisk walks clear the heaviness of winter.|The best season for new beginnings: launch, apply and learn.|Saraswati and Vishnu pooja with yellow flowers.
    Grishma · summer|Cool water, curd, fruit and cotton clothes; keep out of the noon sun.|Do important work before eleven and keep travel short.|Offer cool water to Shiva, to birds and to passers-by.
    Varsha · monsoon|Warm, fresh and light food; keep feet and papers dry.|Leave early for important work and carry documents in a waterproof folder.|Shiva pooja in Shravana; thank your teachers on Guru Purnima.
    Sharad · autumn|Cooling food and evening walks under a clear sky.|Clear skies, clear decisions: present your results and ask.|Maa Durga in Navratri and Lakshmi ji at Diwali.
    Hemant · early winter|Nourishing food, oil massage and exercise.|Energy is strong: take up the heavy work and the long study.|Vishnu and Surya pooja; read the Gita in the morning.
    Shishir · winter|Warm food with sesame and jaggery, and the morning sun.|Fog and cold: keep extra travel time; good for planning and revision.|Surya arghya, and til daan at Makar Sankranti.`);
  T.wx = w => { const s = (w && w.text) || '', c = w && w.unit === '°F' ? x => (x - 32) / 1.8 : x => x; if (!w) return ''; if (/Thunder/.test(s)) return 'Thunderstorm likely: prefer indoor or online work and keep a margin of time.'; if (/Snow|Freezing/.test(s)) return 'Snow or ice likely: travel early and wear warm shoes.'; if (/Rain|Drizzle|Showers/.test(s)) return 'Rain likely: leave 30 minutes early with an umbrella and a waterproof folder.'; if (/Fog/.test(s)) return 'Fog likely: start early and check trains and flights.'; if (w.max != null && c(w.max) >= 40) return 'Very hot: light cotton, water, and travel before eleven.'; if (w.min != null && c(w.min) <= 7) return 'Cold morning: a warm layer under formal clothes.'; return ''; };
  /* travel customs by weekday: Disha Shool, and the old verse (paan, mirror, gud, dhaniya, jeera, dahi, adrak) */
  T.SHOOL = ['west', 'east', 'north', 'north', 'south', 'west', 'east']; T.STEP = ['a betel leaf (paan)', 'a look in the mirror', 'a little jaggery', 'a few coriander seeds', 'a pinch of cumin', 'a spoon of curd', 'a little ginger'];

  /* ---------------- pooja (symbols only, no pictures of the divine) ---------------- */
  T.DE = {
    ganesh: { n: 'Shri Ganesh', ic: '🌺', wd: 3, mantra: 'ॐ गं गणपतये नमः', tr: 'Om Gam Ganapataye Namah', mean: 'I bow to Ganapati, who clears the way.', offer: 'durva grass, red flowers, modak or laddoo', good: 'a smooth start before any form, exam, interview or new work', path: 'Ganesh Atharvashirsha or the 12 names of Ganesh', vr: ['sankashti', 'vinayaka', 'budhvar'], time: '07:00' },
    surya: { n: 'Surya Dev', ic: '🌅', wd: 0, mantra: 'ॐ घृणि सूर्याय नमः', tr: 'Om Ghrini Suryaya Namah', mean: 'I bow to Surya, the giver of light.', offer: 'water from a copper lota with a red flower, facing the rising sun', good: 'authority, government work, confidence and recognition', path: 'Aditya Hridaya Stotra', vr: ['ravivar', 'sankranti', 'chhath'], time: '06:30', key: 'surya' },
    hanuman: { n: 'Shri Hanuman', ic: '🚩', wd: 2, mantra: 'ॐ हं हनुमते नमः', tr: 'Om Ham Hanumate Namah', mean: 'I bow to Hanuman, who gives strength and courage.', offer: 'sindoor, jasmine oil, boondi or gud-chana', good: 'courage, competition and a fearless mind', path: 'Hanuman Chalisa', vr: ['mangalvar', 'shanivar'], time: '07:00', key: 'hanuman' },
    saraswati: { n: 'Maa Saraswati', ic: '📖', wd: 4, mantra: 'ॐ ऐं सरस्वत्यै नमः', tr: 'Om Aim Saraswatyai Namah', mean: 'I bow to Saraswati, the source of learning and speech.', offer: 'white or yellow flowers; place your books and pen before her', good: 'learning, speech, papers and exams', path: 'Saraswati Vandana', vr: ['guruvar'], time: '06:45' },
    vishnu: { n: 'Shri Vishnu', ic: '🐚', wd: 4, mantra: 'ॐ नमो भगवते वासुदेवाय', tr: 'Om Namo Bhagavate Vasudevaya', mean: 'I bow to Vasudeva, who lives in all.', offer: 'tulsi leaves, yellow flowers, chana dal and jaggery', good: 'growth, right guidance and steady protection', path: 'Vishnu Sahasranama', vr: ['ekadashi', 'guruvar', 'purnima'], time: '07:00', key: 'vishnu' },
    lakshmi: { n: 'Maa Lakshmi', ic: '🪷', wd: 5, mantra: 'ॐ श्रीं महालक्ष्म्यै नमः', tr: 'Om Shreem Mahalakshmyai Namah', mean: 'I bow to Mahalakshmi, who gives plenty.', offer: 'lotus or red flowers, kheer or mishri', good: 'income, business and harmony at home', path: 'Shri Suktam or Lakshmi aarti', vr: ['shukravar', 'purnima'], time: '19:00', key: 'lakshmi' },
    shiva: { n: 'Bhagwan Shiv', ic: '🔱', wd: 1, mantra: 'ॐ नमः शिवाय', tr: 'Om Namah Shivaya', mean: 'I bow to Shiva, the auspicious one.', offer: 'water or milk and bel patra on the Shivling', good: 'peace of mind, patience and inner strength', path: 'Shiv Chalisa or Rudrashtakam', vr: ['somvar', 'pradosh', 'shivaratri', 'mahashivaratri'], time: '07:00', key: 'shiv' },
    durga: { n: 'Maa Durga', ic: '🌸', wd: 5, mantra: 'ॐ दुं दुर्गायै नमः', tr: 'Om Dum Durgayai Namah', mean: 'I bow to Durga, who protects.', offer: 'red flowers, a chunri, halwa or fruit', good: 'protection, courage and clear decisions', path: 'Durga Chalisa', vr: ['durgashtami', 'navratri', 'shukravar'], time: '07:00' },
    shani: { n: 'Shani Dev', ic: '🪔', wd: 6, mantra: 'ॐ शं शनैश्चराय नमः', tr: 'Om Sham Shanaishcharaya Namah', mean: 'I bow to Shani, who is just.', offer: 'a mustard-oil diya under a peepal tree, black sesame', good: 'patience, justice and a career that lasts', path: 'Shani Chalisa or Hanuman Chalisa', vr: ['shanivar', 'pradosh', 'amavasya'], time: '18:30', key: 'shani' },
  };
  T.VIDHI = ['Bathe, wear clean clothes and sit on an asan facing east or north.', 'Light a ghee diya and incense, sip a little water (achaman) and remember Ganesh ji first.', 'Sankalp: hold water, rice and a flower in the right hand, say your name, the day and your wish, and leave them at the altar.', 'Offer water, roli or chandan, akshat (rice), flowers and fruit or mishri.', 'Chant the mantra: one mala (108) with a calm mind, or 11 times when you are in a hurry.', 'Do the aarti, then ask pardon for any mistake (kshama prarthana).', 'Take prasad, touch the feet of elders and begin your work.'];
  T.VSAY = { ekadashi: 'Vishnu ji: growth and right guidance', pradosh: 'Shiv ji: patience and freedom from obstacles', sankashti: 'Ganesh ji: clears the way in work', vinayaka: 'Ganesh ji: good for new beginnings', purnima: 'Satyanarayan and Chandra: peace and plenty', amavasya: 'Blessings of the ancestors; a diya under a peepal', shivaratri: 'Shiv ji: inner strength', durgashtami: 'Maa Durga: courage and protection', skanda: 'Kartikeya ji: courage in competition', navratri: 'Maa Durga: nine days of strength', sankranti: 'Surya: daan of til and gud', mahashivaratri: 'Shiv ji: the great night of prayer', chhath: 'Surya: arghya at dusk and dawn', ramnavami: 'Shri Ram: right conduct in work', janmashtami: 'Shri Krishna: wise action' };

  /* ---------------- Vastu ---------------- */
  T.ZONE = { N: ['North', 'Uttar', 'Kuber and Budh', 'career openings and money'], NE: ['North-east', 'Ishan', 'Shiv and Guru', 'prayer, learning and a clear mind'], E: ['East', 'Purva', 'Surya and Indra', 'recognition and government support'], SE: ['South-east', 'Agneya', 'Agni and Shukra', 'energy and cash flow'], S: ['South', 'Dakshin', 'Yama and Mangal', 'name, rest and discipline'], SW: ['South-west', 'Nairutya', 'Pitru and Rahu', 'stability and leadership'], W: ['West', 'Pashchim', 'Varun and Shani', 'gains and results'], NW: ['North-west', 'Vayavya', 'Vayu and Chandra', 'movement, travel and support'], C: ['Centre', 'Brahmasthan', 'Brahma', 'harmony of the whole house'] };
  /* key | icon | name | very good | fine | the easy correction for the other places */
  const vt = s => rows(s).map(r => ({ k: r[0], ic: r[1], n: r[2], good: r[3].split(' '), ok: r[4].split(' '), fix: r[5] }));
  T.HOME = vt(`gate|🚪|Main entrance|N NE E|W NW|Keep the threshold bright and clean, hang a toran of mango or ashoka leaves, put Om or a swastik on the door and light a diya at dusk.
    pooja|🪔|Pooja place|NE E N|W C|Face east or north while praying and keep the altar on a clean raised shelf. A small altar in the north-east corner of any room also works.
    desk|💻|Work or study desk|SW W N E NE|S NW|Turn the chair so that you face north or east, with a wall behind you and no beam above.
    bed|🛏️|Main bedroom|SW S W|NW E|Keep the bed to the south-west side of the room, sleep with the head to the south or east and use calm earthy colours.
    kitchen|🍳|Kitchen|SE|NW S E|Place the stove in the south-east part of the kitchen, cook facing east and keep the stove and the sink apart.
    toilet|🚿|Toilet|NW W|S SE|Keep the door closed and the exhaust on; put a bowl of sea salt inside, change it every week, and keep the place dry and well lit.
    water|💧|Underground tank or borewell|NE N E|NW W|Keep it covered and clean and repair every leak; also keep a small copper or clay water pot in the north-east.
    tank|🛢️|Overhead water tank|SW W|S NW|Repair every leak, use a light colour, and keep some heavy storage in the south-west for balance.
    stairs|🪜|Staircase|S W SW|SE NW|Keep it clean and well lit, store nothing under it and place a green plant near the first step.
    store|📦|Heavy cupboards and store|SW S W|NW SE|Move heavy things step by step to the south or west walls and keep the north and east light and open.
    safe|🔐|Money and documents|SW N S|W E|Keep the cupboard against the south or west wall, so that its door opens to the north or east.
    power|🔌|Meter, inverter, router|SE|NW S E|Keep wires covered and tidy, and place a small red or orange mark or lamp in the south-east.`);
  T.OFFICE = vt(`ogate|🚪|Entrance of the office or cabin|N NE E|W NW|Keep the door clean with a neat name plate and good light, and place a green plant beside it.
    seat|💺|Your seat in the room|SW W S|N E NW|Keep a solid wall or a high-back chair behind you and face north or east.
    files|🗄️|Files and cupboards|SW S W|NW SE|Move the heaviest cupboards to the south or west and keep the north-east corner free.
    opower|🖥️|Printer, server, electrical things|SE|NW S E|Keep cables tidy and add a small red or orange mark in the south-east.
    pantry|☕|Pantry or tea corner|SE|NW S E|Keep it clean, with the kettle on its south-east side and the water a little apart.
    owash|🚻|Washroom|NW W|S SE|Keep the door closed, the place dry and well lit, with a bowl of sea salt changed every week.`);
  T.VQ = [['face', '🧭', 'While working I face', [['N', 'North'], ['NE', 'North-east'], ['E', 'East'], ['SE', 'South-east'], ['S', 'South'], ['SW', 'South-west'], ['W', 'West'], ['NW', 'North-west']], ['N', 'E', 'NE'], ['W', 'NW'], 'Turn the chair or the laptop by a quarter so that you look north or east. If it is fixed, keep a small lamp or a green plant in front of you.'],
    ['head', '😴', 'While sleeping my head is to the', [['S', 'South'], ['E', 'East'], ['W', 'West'], ['N', 'North']], ['S', 'E'], ['W'], 'Turn the pillow so that the head is to the south or east.'],
    ['back', '🧱', 'Behind my chair there is', [['wall', 'A wall'], ['open', 'Open space, a door or a window']], ['wall'], [], 'Use a high-back chair, or place a cupboard or screen behind you.'],
    ['beam', '🏠', 'Above my seat or bed there is', [['no', 'Nothing heavy'], ['yes', 'A beam or a loft']], ['no'], [], 'Shift the chair or bed by a foot, or cover the beam with a light false ceiling or cloth.'],
    ['ne', '✨', 'My north and north-east are', [['clean', 'Clean and open'], ['full', 'Full of things']], ['clean'], [], 'Clear one box a day from the north and north-east: old papers, shoes, dustbins and broken things first.']];
  T.CORNER = rows(`north|🟢|North: the door of career|Keep it open, clean and lit. A green plant or a small bowl of fresh water suits it.
    northeast|🪔|North-east: a clear mind|Light a diya here every morning. No shoes, dustbin or heavy box.
    east|🌅|East: recognition|Open the curtains at sunrise. Keep your awards or name plate here.
    southwest|🏔️|South-west: stability|Your own seat, a heavy cupboard or a family photograph gives firmness.
    desk|🗂️|Desk|Only today’s work on it, water on the north-east side, the lamp or charger on the south-east side.
    door|🚪|Door and name plate|A clean, readable name plate, a working bell and a toran on festivals.
    papers|📁|Certificates and CV|Keep them in one yellow or green folder in the north or east part of the cupboard.`);
  T.NOTE = 'Traditional Jyotish, numerology and Vastu, for encouragement and planning. It is belief, not proof, and not a promise: your own work and preparation decide the result. For health, legal or money matters ask a qualified person.';
})();
