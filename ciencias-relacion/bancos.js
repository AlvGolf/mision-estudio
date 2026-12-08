// Bancos de preguntas de Ciencias de 5º (The Interaction Function & Coordination), en inglés sencillo.
// Salen solo de las diez fichas del cole del 7-dic-2026 (sin la «Mission 1: The Alarm Clock Scenario»).
// Formatos: MC {q,opts,a,ex} · ESCRIBE {q,acc,show,ex} · ORDEN {q,items,ex} · LINES {q,pairs} · BINS {q,bins,items} · SWIPE {pre,w,tr,ok,ex}.

// ===== 1. The Interaction Function: stimulus, coordination, response · the chain =====
const INTER_MC = [
  {q:'What do we call detecting changes in the environment and reacting to them?', opts:['The Interaction Function','The Skeletal System','The Five Senses','The Muscular System'], a:'The Interaction Function', ex:'To survive, we detect changes and react to them: this is the Interaction Function.'},
  {q:'How many stages does interaction have?', opts:['3','2','5','206'], a:'3', ex:'The 3 stages are stimulus, coordination and response.'},
  {q:'A change in the environment that we can detect is a…', opts:['stimulus','response','muscle','tendon'], a:'stimulus', ex:'A stimulus is a change we can detect, like a loud sound.'},
  {q:'Which one is a stimulus?', opts:['A flash of light','Jumping','Smiling','Running'], a:'A flash of light', ex:'A flash of light is a change we detect. Jumping, smiling and running are responses.'},
  {q:'Which one is a response?', opts:['Running','A loud sound','Hot temperature','A flash of light'], a:'Running', ex:'The response is the final action of our motor system, like running.'},
  {q:'In coordination, what receives the message from our senses?', opts:['The brain and nervous system','The muscles and tendons','The bones and joints','The skin and hair'], a:'The brain and nervous system', ex:'The brain and nervous system receive the message, decide what to do and send orders.'},
  {q:'Where does the brain send quick orders?', opts:['To our muscles','To our bones','To our ears','To our skin'], a:'To our muscles', ex:'In coordination the brain sends quick orders to our muscles.'},
  {q:'The final action performed by our motor system is the…', opts:['response','stimulus','receptor','coordinator'], a:'response', ex:'Response: the final action, like jumping, running or smiling.'},
  {q:'In the chain, what comes right after the stimulus?', opts:['Receptor','Response','Effector','Coordinator'], a:'Receptor', ex:'Stimulus → receptor → coordinator → effector → response.'},
  {q:'Which part of the body is the coordinator?', opts:['The brain','The muscle','The skin','The eye'], a:'The brain', ex:'The coordinator is the brain, the body\'s master computer.'},
  {q:'What are the receptors?', opts:['Our senses','Our muscles','Our bones','Our joints'], a:'Our senses', ex:'The receptors are our senses: they detect the stimulus.'},
  {q:'What is the effector?', opts:['A muscle (locomotor system)','The brain','A sense organ','A loud sound'], a:'A muscle (locomotor system)', ex:'An effector, like a muscle, receives the movement command.'},
  {q:'Leo touches a sharp thorn on a rose. What is the stimulus?', opts:['The sharp thorn','His brain','His arm muscle','Pulling his hand away'], a:'The sharp thorn', ex:'The thorn is the change he detects: the stimulus.'},
  {q:'Leo pulls his hand away from the thorn. This is the…', opts:['response','stimulus','receptor','coordinator'], a:'response', ex:'Moving the hand away is the final action: the response.'},
  {q:'Which order is correct?', opts:['Stimulus → coordination → response','Response → coordination → stimulus','Coordination → stimulus → response','Stimulus → response → coordination'], a:'Stimulus → coordination → response', ex:'First the stimulus, then coordination, and finally the response.'}
];

const INTER_ESCRIBE = [
  {q:'Detecting changes in the environment and reacting to them is called the <b>Interaction ___</b>.', acc:['function','interaction function','the interaction function'], show:'Function', ex:'This is called the Interaction Function.'},
  {q:'A change in the environment that we can detect (a loud sound, a flash of light) is a ___.', acc:['stimulus','a stimulus'], show:'stimulus', ex:'Stage 1 is the stimulus.'},
  {q:'The brain and nervous system receive the message, decide what to do and send orders. This stage is ___.', acc:['coordination'], show:'coordination', ex:'Stage 2 is coordination.'},
  {q:'The final action performed by our motor system (jumping, running, smiling) is the ___.', acc:['response','the response','a response'], show:'response', ex:'Stage 3 is the response.'},
  {q:'Stimulus → <b>___</b> (senses) → coordinator → effector → response', acc:['receptor','receptors','the receptor'], show:'receptor', ex:'The senses are the receptors.'},
  {q:'Stimulus → receptor → <b>___</b> (brain) → effector → response', acc:['coordinator','the coordinator'], show:'coordinator', ex:'The brain is the coordinator.'},
  {q:'Stimulus → receptor → coordinator → <b>___</b> (muscles) → response', acc:['effector','effectors','the effector'], show:'effector', ex:'The muscles are the effectors.'},
  {q:'The coordinator of the body, the master computer, is the ___.', acc:['brain','the brain'], show:'brain', ex:'The coordinator receives the message in the brain.'},
  {q:'The effector, like a muscle, belongs to the ___ system.', acc:['locomotor','motor','locomotor system','motor system'], show:'locomotor', ex:'The effector is part of the locomotor (motor) system.'}
];

const INTER_ORDEN = [
  {q:'Put the chain of interaction in order', items:['Stimulus','Receptor','Coordinator','Effector','Response'], ex:'Stimulus → receptor (senses) → coordinator (brain) → effector (muscles) → response.'},
  {q:'Put what happens to Leo in order', items:['He touches a thorn','His senses detect it','His brain decides','His muscles move','He pulls his hand'], ex:'Stimulus, receptor, coordinator, effector and response.'},
  {q:'Put the parts of the body in order, from stimulus to response', items:['Senses','Brain','Muscles','Action'], ex:'The senses detect, the brain decides, the muscles move and we act.'}
];

// ===== 2. Sensory organs, receptors and nerve impulses =====
const SENT_MC = [
  {q:'We detect stimuli using our…', opts:['sensory organs','bones','tendons','joints'], a:'sensory organs', ex:'We detect stimuli using our sensory organs.'},
  {q:'Sensory organs contain specialized…', opts:['receptors','ligaments','vertebrae','ossicles'], a:'receptors', ex:'They contain specialized receptors.'},
  {q:'Receptors turn stimuli into electrical signals called…', opts:['nerve impulses','sound waves','taste buds','chemical particles'], a:'nerve impulses', ex:'The electrical signals are called nerve impulses.'},
  {q:'What kind of signals are nerve impulses?', opts:['Electrical signals','Sound waves','Light rays','Chemical particles'], a:'Electrical signals', ex:'Receptors turn stimuli into electrical signals: nerve impulses.'},
  {q:'How many senses are there on the worksheet?', opts:['5','3','4','6'], a:'5', ex:'Sight, hearing, smell, taste and touch: the five senses.'},
  {q:'What is the organ of sight?', opts:['The eye','The ear','The nose','The skin'], a:'The eye', ex:'The organ of sight is the eye.'},
  {q:'What is the organ of hearing?', opts:['The ear','The eye','The tongue','The nose'], a:'The ear', ex:'Our ears detect sound waves.'},
  {q:'What is the organ of smell?', opts:['The nose','The tongue','The eye','The skin'], a:'The nose', ex:'The organ of smell is the nose.'},
  {q:'What is the organ of taste?', opts:['The tongue','The nose','The ear','The eye'], a:'The tongue', ex:'Our tongue is covered in taste buds.'},
  {q:'What is the organ of touch?', opts:['The skin','The tongue','The ear','The eye'], a:'The skin', ex:'The organ of touch is our skin.'}
];

const SENT_ESCRIBE = [
  {q:'We detect stimuli using our <b>___ organs</b>.', acc:['sensory','sense','sensory organs'], show:'sensory', ex:'Sensory organs detect stimuli.'},
  {q:'Sensory organs contain specialized ___ that turn stimuli into signals.', acc:['receptors','receptor'], show:'receptors', ex:'The receptors are inside the sensory organs.'},
  {q:'Electrical signals made by the receptors are called <b>nerve ___</b>.', acc:['impulses','impulse','nerve impulses'], show:'impulses', ex:'They are called nerve impulses.'},
  {q:'The organ of sight is the ___.', acc:['eye','the eye','eyes'], show:'eye', ex:'Sight: the eye.'},
  {q:'The organ of hearing is the ___.', acc:['ear','the ear','ears'], show:'ear', ex:'Hearing: the ear.'},
  {q:'The organ of smell is the ___.', acc:['nose','the nose'], show:'nose', ex:'Smell: the nose.'},
  {q:'The organ of taste is the ___.', acc:['tongue','the tongue'], show:'tongue', ex:'Taste: the tongue.'},
  {q:'The organ of touch is the ___.', acc:['skin','the skin'], show:'skin', ex:'Touch: the skin.'}
];

const SENT_LINES = [
  {q:'Join each sense with its organ', pairs:[['Sight','Eye'],['Hearing','Ear'],['Smell','Nose'],['Taste','Tongue'],['Touch','Skin']]},
  {q:'Join each part with its job', pairs:[['Iris','Controls how much light enters'],['Eardrum','Vibrates when sound hits it'],['Olfactory bulb','Sends smell signals to the brain'],['Taste buds','Detect 5 basic flavors'],['Dermis','Has thousands of receptors']]},
  {q:'Join each part of the eye with its job', pairs:[['Cornea & lens','Focus the incoming light'],['Iris','The colored part'],['Pupil','Dark opening in the center'],['Retina','The screen at the back'],['Optic nerve','Carries images to the brain']]},
  {q:'Join each part of the ear with its job', pairs:[['Outer ear','Funnels sound waves inside'],['Eardrum','Thin membrane that vibrates'],['Ossicles','Multiply the vibrations'],['Cochlea','Vibrations into nerve messages'],['Auditory nerve','Sends sound messages to the brain']]}
];

// ===== 3. Sight: the eye =====
const OJO_MC = [
  {q:'Which parts are clear covers that focus the incoming light?', opts:['Cornea and lens','Iris and pupil','Retina and optic nerve','Eardrum and cochlea'], a:'Cornea and lens', ex:'Cornea & lens: clear covers that focus the incoming light.'},
  {q:'What is the iris?', opts:['The colored part of the eye','The screen at the back','The dark opening','The cable to the brain'], a:'The colored part of the eye', ex:'The iris is the colored part that controls how much light enters.'},
  {q:'What does the iris control?', opts:['How much light enters','How loud a sound is','The images in the brain','The taste of food'], a:'How much light enters', ex:'The iris controls how much light enters.'},
  {q:'What is the pupil?', opts:['The dark opening in the center of the iris','The colored part of the eye','The screen at the back','A clear cover'], a:'The dark opening in the center of the iris', ex:'Pupil: the dark opening in the center of the iris.'},
  {q:'Which part is the screen at the back of the eye?', opts:['Retina','Iris','Pupil','Cornea'], a:'Retina', ex:'The retina is the screen at the back.'},
  {q:'What does the retina do?', opts:['Captures the light and turns it into impulses','Controls how much light enters','Funnels sound waves','Detects chemicals'], a:'Captures the light and turns it into impulses', ex:'The retina captures the light and turns it into impulses.'},
  {q:'Which part carries the images to the brain?', opts:['Optic nerve','Auditory nerve','Iris','Lens'], a:'Optic nerve', ex:'The optic nerve is the super-fast cable to the brain.'},
  {q:'The optic nerve is like a super-fast…', opts:['cable','screen','window','drum'], a:'cable', ex:'The super-fast cable that carries the images to the brain.'},
  {q:'Where is the pupil?', opts:['In the center of the iris','At the back of the eye','Inside the ear','Behind the retina'], a:'In the center of the iris', ex:'The pupil is the dark opening in the center of the iris.'},
  {q:'Light enters the eye and is transformed into…', opts:['images','sounds','smells','flavors'], a:'images', ex:'Light enters the eye and is transformed into images.'},
  {q:'Where does the optic nerve take the images?', opts:['To the brain','To the muscles','To the ear','To the tongue'], a:'To the brain', ex:'It carries the images to the brain.'},
  {q:'Which part of the eye gives Mia her eye color?', opts:['Iris','Pupil','Retina','Optic nerve'], a:'Iris', ex:'The iris is the colored part of the eye.'}
];

const OJO_ESCRIBE = [
  {q:'Clear covers that focus the incoming light: the cornea and the ___.', acc:['lens','the lens'], show:'lens', ex:'Cornea & lens focus the light.'},
  {q:'Clear covers that focus the incoming light: the lens and the ___.', acc:['cornea','the cornea'], show:'cornea', ex:'Cornea & lens focus the light.'},
  {q:'The colored part that controls how much light enters is the ___.', acc:['iris','the iris'], show:'iris', ex:'The iris is the colored part.'},
  {q:'The dark opening in the center of the iris is the ___.', acc:['pupil','the pupil'], show:'pupil', ex:'The pupil is the dark opening.'},
  {q:'The screen at the back of the eye that turns light into impulses is the ___.', acc:['retina','the retina'], show:'retina', ex:'The retina is the screen at the back.'},
  {q:'The super-fast cable that carries the images to the brain is the ___.', acc:['optic nerve','the optic nerve'], show:'optic nerve', ex:'The optic nerve carries the images.'},
  {q:'The organ of sight is the eye. Light enters the eye and is transformed into ___.', acc:['images','image'], show:'images', ex:'Light is transformed into images.'}
];

const OJO_ORDEN = [
  {q:'Put the path of light in order', items:['Cornea','Pupil','Lens','Retina','Optic nerve','Brain'], ex:'Light goes through the cornea, the pupil and the lens to the retina; the optic nerve carries the images to the brain.'},
  {q:'Put the path of light in order', items:['Light enters','Retina','Optic nerve','Brain'], ex:'The retina turns light into impulses and the optic nerve carries them to the brain.'},
  {q:'Put the path of light in order', items:['Light','Pupil','Retina','Optic nerve','Brain'], ex:'Light passes the pupil, reaches the retina and travels along the optic nerve to the brain.'}
];

// ===== 4. Hearing: the ear =====
const OIDO_MC = [
  {q:'What do our ears detect?', opts:['Sound waves','Light','Chemical particles','Temperature'], a:'Sound waves', ex:'Our ears detect sound waves traveling through the air.'},
  {q:'Which part funnels sound waves inside?', opts:['The outer ear','The cochlea','The eardrum','The auditory nerve'], a:'The outer ear', ex:'The outer ear (pinna & ear canal) funnels sound waves inside.'},
  {q:'The outer ear is made of the pinna and the…', opts:['ear canal','cochlea','eardrum','stirrup'], a:'ear canal', ex:'Outer ear: pinna & ear canal.'},
  {q:'What is the eardrum?', opts:['A thin membrane that vibrates','A liquid-filled spiral','Three tiny bones','A cable to the brain'], a:'A thin membrane that vibrates', ex:'The eardrum vibrates when sound hits it.'},
  {q:'What are the ossicles?', opts:['Three tiny bones','Three tiny muscles','Two clear covers','Thousands of receptors'], a:'Three tiny bones', ex:'The ossicles are three tiny bones: hammer, anvil and stirrup.'},
  {q:'Which one is NOT an ossicle?', opts:['Cochlea','Hammer','Anvil','Stirrup'], a:'Cochlea', ex:'The ossicles are the hammer, the anvil and the stirrup.'},
  {q:'What do the ossicles do to the vibrations?', opts:['Multiply them','Stop them','Turn them into light','Send them to the nose'], a:'Multiply them', ex:'The ossicles multiply the vibrations.'},
  {q:'What is the cochlea?', opts:['A liquid-filled spiral organ','A thin membrane','A tiny bone','The colored part of the eye'], a:'A liquid-filled spiral organ', ex:'The cochlea is a liquid-filled spiral organ.'},
  {q:'Which part translates vibrations into nerve messages?', opts:['Cochlea','Pinna','Eardrum','Ear canal'], a:'Cochlea', ex:'The cochlea translates vibrations into nerve messages.'},
  {q:'Which part sends the sound messages directly to the brain?', opts:['Auditory nerve','Optic nerve','Olfactory bulb','Ear canal'], a:'Auditory nerve', ex:'The auditory nerve sends the sound messages to the brain.'},
  {q:'Where are the ossicles?', opts:['In the middle ear','In the outer ear','In the eye','In the nose'], a:'In the middle ear', ex:'The middle ear has the ossicles.'},
  {q:'Where is the cochlea?', opts:['In the inner ear','In the outer ear','In the middle of the eye','In the nasal cavity'], a:'In the inner ear', ex:'Inner ear: the cochlea.'}
];

const OIDO_ESCRIBE = [
  {q:'The outer ear is the pinna and the <b>ear ___</b>.', acc:['canal','ear canal'], show:'canal', ex:'Outer ear: pinna & ear canal.'},
  {q:'The part of the outer ear that we can see and that collects sound is the ___.', acc:['pinna','the pinna'], show:'pinna', ex:'Sound waves are collected by the outer ear (pinna).'},
  {q:'A thin membrane that vibrates when sound hits it is the ___.', acc:['eardrum','the eardrum','ear drum'], show:'eardrum', ex:'The eardrum vibrates.'},
  {q:'The three tiny bones that multiply the vibrations are the ___.', acc:['ossicles','the ossicles'], show:'ossicles', ex:'Ossicles: hammer, anvil, stirrup.'},
  {q:'The ossicles are the hammer, the anvil and the ___.', acc:['stirrup','the stirrup','stapes'], show:'stirrup', ex:'Hammer, anvil, stirrup.'},
  {q:'The ossicles are the hammer, the stirrup and the ___.', acc:['anvil','the anvil','incus'], show:'anvil', ex:'Hammer, anvil, stirrup.'},
  {q:'The ossicles are the anvil, the stirrup and the ___.', acc:['hammer','the hammer','malleus'], show:'hammer', ex:'Hammer, anvil, stirrup.'},
  {q:'A liquid-filled spiral organ that translates vibrations into nerve messages is the ___.', acc:['cochlea','the cochlea'], show:'cochlea', ex:'The cochlea is in the inner ear.'},
  {q:'The nerve that sends the sound messages directly to the brain is the ___.', acc:['auditory nerve','the auditory nerve'], show:'auditory nerve', ex:'The auditory nerve goes to the brain.'}
];

const OIDO_ORDEN = [
  {q:'Put the path of sound in order', items:['Pinna','Ear canal','Eardrum','Ossicles','Cochlea','Auditory nerve'], ex:'Pinna and ear canal → eardrum → ossicles → cochlea → auditory nerve to the brain.'},
  {q:'Put the path of sound in order', items:['Eardrum','Hammer','Anvil','Stirrup','Cochlea'], ex:'The eardrum vibrates, the hammer, anvil and stirrup multiply the vibrations, and the cochlea turns them into nerve messages.'},
  {q:'Put the journey in 4 steps in order', items:['Sound enters','Vibrations amplify','Signals convert','Message to the brain'], ex:'Outer ear, middle ear, inner ear and auditory nerve.'},
  {q:'Put the parts of the ear in order', items:['Outer ear','Middle ear','Inner ear','Auditory nerve','Brain'], ex:'Sound goes from the outer ear to the middle and inner ear, and the auditory nerve takes it to the brain.'}
];

// ===== 5. Smell: the nose =====
const NARIZ_MC = [
  {q:'What carries chemical particles into our nose?', opts:['Air','Light','Blood','Saliva'], a:'Air', ex:'Air carries chemical particles into our nasal cavity.'},
  {q:'Air carries chemical particles into our…', opts:['nasal cavity','ear canal','cochlea','retina'], a:'nasal cavity', ex:'Air carries chemical particles into the nasal cavity.'},
  {q:'Which part detects the chemicals and sends smell signals to the brain?', opts:['Olfactory bulb','Taste buds','Eardrum','Iris'], a:'Olfactory bulb', ex:'The olfactory bulb detects these chemicals.'},
  {q:'What does the olfactory bulb detect?', opts:['Chemical particles','Sound waves','Light','Pressure'], a:'Chemical particles', ex:'It detects the chemicals that the air carries.'},
  {q:'Where does the olfactory bulb send smell signals?', opts:['To the brain','To the tongue','To the muscles','To the lungs'], a:'To the brain', ex:'It sends smell signals to the brain.'},
  {q:'When do scent particles go up your nose?', opts:['When you breathe in','When you blink','When you swallow','When you listen'], a:'When you breathe in', ex:'Tiny particles in the air go up your nose when you breathe in.'},
  {q:'What can a smell bring?', opts:['Memories and feelings','Strong bones','Loud sounds','Bright light'], a:'Memories and feelings', ex:'Every smell can bring memories and feelings!'},
  {q:'Which word is about smell?', opts:['Olfactory','Auditory','Optic','Skeletal'], a:'Olfactory', ex:'Olfactory bulb: smell. Auditory: hearing. Optic: sight.'},
  {q:'Sam smells cookies. Who recognizes the smell?', opts:['His brain','His tongue','His ears','His skin'], a:'His brain', ex:'Your brain identifies the smell.'}
];

const NARIZ_ESCRIBE = [
  {q:'The organ of smell is the ___.', acc:['nose','the nose'], show:'nose', ex:'Smell: the nose.'},
  {q:'Air carries chemical particles into our <b>nasal ___</b>.', acc:['cavity','nasal cavity'], show:'cavity', ex:'The nasal cavity is inside the nose.'},
  {q:'The part that detects the chemicals and sends smell signals to the brain is the <b>olfactory ___</b>.', acc:['bulb','olfactory bulb'], show:'bulb', ex:'The olfactory bulb.'},
  {q:'Air carries <b>___ particles</b> into our nose.', acc:['chemical','chemical particles'], show:'chemical', ex:'Chemical particles from smells.'},
  {q:'The olfactory bulb sends smell signals to the ___.', acc:['brain','the brain'], show:'brain', ex:'The brain recognizes the smell.'},
  {q:'The word for things about smell is ___ (olfactory bulb).', acc:['olfactory'], show:'olfactory', ex:'Olfactory means about smell.'}
];

const NARIZ_ORDEN = [
  {q:'Put the path of a smell in order', items:['Chemical particles','Nasal cavity','Olfactory bulb','Smell signals','Brain'], ex:'Air carries particles into the nasal cavity; the olfactory bulb sends smell signals to the brain.'},
  {q:'Put how we smell in order', items:['Particles enter nose','Receptors detect them','Messages to brain','Smell is recognized'], ex:'Scent particles enter, receptors detect them, messages go to the brain and it recognizes the smell.'}
];

// ===== 6. Taste: the tongue =====
const GUSTO_MC = [
  {q:'Our tongue is covered in tiny bumps called…', opts:['taste buds','ossicles','receptors of light','vertebrae'], a:'taste buds', ex:'Tiny bumps called taste buds.'},
  {q:'How many basic flavors do taste buds detect?', opts:['5','3','4','10'], a:'5', ex:'Sweet, salty, sour, bitter and umami.'},
  {q:'Which one is NOT a basic flavor?', opts:['Spicy','Sweet','Bitter','Umami'], a:'Spicy', ex:'The 5 basic flavors are sweet, salty, sour, bitter and umami.'},
  {q:'A lemon tastes…', opts:['sour','sweet','salty','umami'], a:'sour', ex:'Lemons and limes are sour.'},
  {q:'A doughnut tastes…', opts:['sweet','bitter','sour','salty'], a:'sweet', ex:'Doughnuts, cake and lollipops are sweet.'},
  {q:'Coffee tastes…', opts:['bitter','sweet','salty','sour'], a:'bitter', ex:'Coffee is bitter.'},
  {q:'A pretzel tastes…', opts:['salty','sour','bitter','sweet'], a:'salty', ex:'Chips and pretzels are salty.'},
  {q:'Cheese and tomato taste…', opts:['umami','sour','bitter','sweet'], a:'umami', ex:'On the worksheet, cheese, tomato and soup are umami.'},
  {q:'If your nose is blocked, you cannot…', opts:['taste food properly','see well','hear well','move your arm'], a:'taste food properly', ex:'Smell and taste work closely together.'},
  {q:'Which two senses work closely together?', opts:['Smell and taste','Sight and hearing','Touch and hearing','Sight and touch'], a:'Smell and taste', ex:'If your nose is blocked, you cannot taste food properly.'}
];

const GUSTO_ESCRIBE = [
  {q:'Our tongue is covered in tiny bumps called <b>taste ___</b>.', acc:['buds','taste buds'], show:'buds', ex:'Taste buds detect flavors.'},
  {q:'Lemons and limes have a ___ flavor.', acc:['sour'], show:'sour', ex:'Sour: lemon, lime.'},
  {q:'Cake, doughnuts and lollipops have a ___ flavor.', acc:['sweet'], show:'sweet', ex:'Sweet: doughnut, cake, lollipop.'},
  {q:'Chips and pretzels have a ___ flavor.', acc:['salty'], show:'salty', ex:'Salty: chips, pretzels.'},
  {q:'Coffee has a ___ flavor.', acc:['bitter'], show:'bitter', ex:'Bitter: coffee.'},
  {q:'The fifth basic flavor (cheese, tomato) is ___.', acc:['umami'], show:'umami', ex:'Sweet, salty, sour, bitter and umami.'},
  {q:'Smell and taste work together: if your ___ is blocked, you cannot taste food properly.', acc:['nose','the nose'], show:'nose', ex:'A blocked nose spoils the taste.'}
];

const GUSTO_BINS = [
  {q:'Which flavor is each food?', bins:['Sweet','Salty','Sour'], items:[{t:'Doughnut',b:0},{t:'Cake',b:0},{t:'Lollipop',b:0},{t:'Chips',b:1},{t:'Pretzel',b:1},{t:'Lemon',b:2},{t:'Lime',b:2}]},
  {q:'Which flavor is each food?', bins:['Sour','Bitter','Umami'], items:[{t:'Lemon',b:0},{t:'Lime',b:0},{t:'Coffee',b:1},{t:'Dark chocolate',b:1},{t:'Cheese',b:2},{t:'Tomato',b:2},{t:'Soup',b:2}]},
  {q:'Which flavor is each food?', bins:['Sweet','Bitter','Umami'], items:[{t:'Lollipop',b:0},{t:'Doughnut',b:0},{t:'Coffee',b:1},{t:'Dark chocolate',b:1},{t:'Tomato',b:2},{t:'Cheese',b:2}]},
  {q:'Which flavor is each food?', bins:['Salty','Sour','Umami'], items:[{t:'Pretzel',b:0},{t:'Chips',b:0},{t:'Lime',b:1},{t:'Lemon',b:1},{t:'Tomato',b:2},{t:'Cheese',b:2}]}
];

// ===== 7. Touch: the skin =====
const PIEL_MC = [
  {q:'What is the organ of touch?', opts:['The skin','The tongue','The nose','The ear'], a:'The skin', ex:'The organ of touch is our skin.'},
  {q:'What is the largest organ in our body?', opts:['The skin','The brain','The femur','The eye'], a:'The skin', ex:'Our skin is the largest organ!'},
  {q:'What is the epidermis?', opts:['The protective outer layer','The inner layer with receptors','A tiny bone','A taste bud'], a:'The protective outer layer', ex:'Epidermis: the protective outer layer.'},
  {q:'What is the dermis?', opts:['The inner layer with thousands of receptors','The protective outer layer','The colored part of the eye','A liquid-filled spiral'], a:'The inner layer with thousands of receptors', ex:'Dermis: the inner layer containing thousands of receptors.'},
  {q:'Which layer of the skin has the receptors?', opts:['Dermis','Epidermis','Retina','Cochlea'], a:'Dermis', ex:'The dermis contains thousands of receptors.'},
  {q:'Hot and cold are detected by…', opts:['temperature receptors','texture receptors','pressure receptors','taste buds'], a:'temperature receptors', ex:'Temperature: hot/cold.'},
  {q:'Rough and smooth are detected by…', opts:['texture receptors','temperature receptors','pain receptors','the olfactory bulb'], a:'texture receptors', ex:'Texture: rough/smooth.'},
  {q:'Which one is NOT detected by the skin receptors?', opts:['Color','Temperature','Pressure','Pain'], a:'Color', ex:'Skin receptors detect temperature, texture, pressure and pain.'},
  {q:'Ana touches a sharp thorn and says "Ouch!". Which receptors work?', opts:['Pain receptors','Texture receptors','Temperature receptors','Sound receptors'], a:'Pain receptors', ex:'Ouch! Pain receptors.'},
  {q:'Where do the skin receptors send their signal?', opts:['To the brain','To the tongue','To the bones','To the ear'], a:'To the brain', ex:'Nerve signal to the brain.'}
];

const PIEL_ESCRIBE = [
  {q:'The organ of touch, the largest organ in our body, is the ___.', acc:['skin','the skin'], show:'skin', ex:'The skin is the largest organ.'},
  {q:'The protective outer layer of the skin is the ___.', acc:['epidermis','the epidermis'], show:'epidermis', ex:'Epidermis: outer layer.'},
  {q:'The inner layer of the skin, with thousands of receptors, is the ___.', acc:['dermis','the dermis'], show:'dermis', ex:'Dermis: inner layer.'},
  {q:'Skin receptors detect hot and cold: the ___.', acc:['temperature'], show:'temperature', ex:'Temperature (hot/cold).'},
  {q:'Skin receptors detect rough and smooth: the ___.', acc:['texture'], show:'texture', ex:'Texture (rough/smooth).'},
  {q:'Skin receptors detect temperature, texture, ___ and pain.', acc:['pressure'], show:'pressure', ex:'Temperature, texture, pressure and pain.'},
  {q:'Skin receptors detect temperature, texture, pressure and ___.', acc:['pain'], show:'pain', ex:'Temperature, texture, pressure and pain.'}
];

const PIEL_BINS = [
  {q:'Which skin receptors detect it?', bins:['Temperature','Texture','Pain'], items:[{t:'Touching an ice cube',b:0},{t:'A hot cup of soup',b:0},{t:'Cold snow',b:0},{t:'Rough tree bark',b:1},{t:'A smooth glass',b:1},{t:'Rough sandpaper',b:1},{t:'A sharp thorn',b:2},{t:'A bee sting',b:2}]},
  {q:'Which skin receptors detect it?', bins:['Texture','Pressure','Pain'], items:[{t:'A smooth stone',b:0},{t:'Rough sandpaper',b:0},{t:'A strong hug',b:1},{t:'Someone squeezes your hand',b:1},{t:'Pressing a button',b:1},{t:'A cut on your finger',b:2},{t:'Hitting your toe: ouch!',b:2}]},
  {q:'Which skin receptors detect it?', bins:['Temperature','Pressure','Pain'], items:[{t:'The hot sun on your arm',b:0},{t:'A cold glass of water',b:0},{t:'A heavy bag on your hand',b:1},{t:'A strong hug',b:1},{t:'A sharp thorn',b:2},{t:'A bee sting',b:2}]}
];

// ===== 8. The skeleton and the bones =====
const HUESO_MC = [
  {q:'How many bones does the adult human skeleton have?', opts:['206','106','306','26'], a:'206', ex:'The adult human skeleton has 206 bones.'},
  {q:'How many main jobs does the skeleton have?', opts:['3','2','5','206'], a:'3', ex:'Support, protection and movement.'},
  {q:'Which job keeps us upright, like the wooden frame of a tent?', opts:['Support','Protection','Movement','Coordination'], a:'Support', ex:'Support: it keeps us upright.'},
  {q:'The skeleton keeps us upright like…', opts:['the wooden frame of a tent','a super-fast cable','a liquid-filled spiral','a thin membrane'], a:'the wooden frame of a tent', ex:'Support: like the wooden frame of a tent.'},
  {q:'Hard bones protect soft organs. This job is…', opts:['protection','support','movement','response'], a:'protection', ex:'Protection: hard bones protect soft organs.'},
  {q:'What does the skull protect?', opts:['The brain','The heart','The lungs','The stomach'], a:'The brain', ex:'The skull protects the brain.'},
  {q:'What protects the heart and lungs?', opts:['The ribcage','The skull','The pelvis','The femur'], a:'The ribcage', ex:'The ribcage protects the heart and lungs.'},
  {q:'For movement, the bones act as… that muscles pull on.', opts:['levers','cables','screens','drums'], a:'levers', ex:'Movement: bones act as levers that muscles pull on.'},
  {q:'Which bone is in the thigh?', opts:['Femur','Humerus','Ulna','Sternum'], a:'Femur', ex:'The femur is the long bone of the thigh.'},
  {q:'Which bone is in the upper arm?', opts:['Humerus','Femur','Fibula','Pelvis'], a:'Humerus', ex:'The humerus is the bone of the upper arm.'},
  {q:'Which two bones are in the lower arm?', opts:['Radius and ulna','Femur and fibula','Skull and sternum','Ribs and pelvis'], a:'Radius and ulna', ex:'The radius and the ulna are in the lower arm.'},
  {q:'Which bone is in the lower leg?', opts:['Fibula','Humerus','Radius','Sternum'], a:'Fibula', ex:'The fibula is in the lower leg.'},
  {q:'Small bones that form the spine are the…', opts:['vertebrae','ribs','ossicles','ulnas'], a:'vertebrae', ex:'The vertebrae form the spine.'},
  {q:'Which bone is in the middle of the chest?', opts:['Sternum','Pelvis','Skull','Femur'], a:'Sternum', ex:'The sternum is in the middle of the chest, joined to the ribs.'},
  {q:'Which bone is at the hips?', opts:['Pelvis','Sternum','Humerus','Skull'], a:'Pelvis', ex:'The pelvis is at the hips; the legs join it.'}
];

const HUESO_ESCRIBE = [
  {q:'The bone of the head that protects the brain', acc:['skull','the skull'], show:'skull', ex:'The skull protects the brain.'},
  {q:'The small bones in a column along your back (two names)', acc:['vertebrae','spine','the spine','the vertebrae','vertebra'], show:'vertebrae / spine', ex:'The vertebrae form the spine.'},
  {q:'The flat bone in the middle of the chest, joined to the ribs', acc:['sternum','the sternum'], show:'sternum', ex:'The sternum is in the middle of the chest.'},
  {q:'The curved bones that form the ribcage and protect the heart and lungs', acc:['ribs','the ribs','rib'], show:'ribs', ex:'The ribs form the ribcage.'},
  {q:'The long bone of the upper arm', acc:['humerus','the humerus'], show:'humerus', ex:'The humerus is in the upper arm.'},
  {q:'The lower arm has two bones: the ulna and the ___', acc:['radius','the radius'], show:'radius', ex:'Radius and ulna: the lower arm.'},
  {q:'The lower arm has two bones: the radius and the ___', acc:['ulna','the ulna'], show:'ulna', ex:'Radius and ulna: the lower arm.'},
  {q:'The big bone of the hips, where the legs join', acc:['pelvis','the pelvis'], show:'pelvis', ex:'The pelvis is at the hips.'},
  {q:'The long bone of the thigh', acc:['femur','the femur'], show:'femur', ex:'The femur is in the thigh.'},
  {q:'The thin bone of the lower leg, below the knee', acc:['fibula','the fibula'], show:'fibula', ex:'The fibula is in the lower leg.'},
  {q:'The adult human skeleton has ___ bones.', acc:['206','two hundred six'], show:'206', ex:'206 bones.'},
  {q:'The skeleton keeps us upright, like the wooden frame of a tent. This job is ___.', acc:['support'], show:'support', ex:'Support.'},
  {q:'Hard bones protect soft organs. This job is ___.', acc:['protection'], show:'protection', ex:'Protection.'},
  {q:'The bones act as levers that muscles pull on. This job is ___.', acc:['movement'], show:'movement', ex:'Movement.'},
  {q:'The ___ protects the heart and lungs.', acc:['ribcage','the ribcage','rib cage','ribs','the ribs'], show:'ribcage', ex:'The ribcage protects the heart and lungs.'}
];

const HUESO_LINES = [
  {q:'Join each bone with where it is', pairs:[['Skull','Head'],['Humerus','Upper arm'],['Femur','Thigh'],['Fibula','Lower leg'],['Pelvis','Hips']]},
  {q:'Join each bone with where it is', pairs:[['Sternum','Middle of the chest'],['Vertebrae','The spine, in your back'],['Radius and ulna','Lower arm'],['Ribs','Around the chest'],['Femur','Thigh']]},
  {q:'Join each one with its job', pairs:[['Skull','Protects the brain'],['Ribcage','Protects the heart and lungs'],['Support','Keeps us upright'],['Movement','Levers that muscles pull on'],['Protection','Hard bones protect soft organs']]}
];

// ===== 9. Joints and ligaments =====
const ARTIC_MC = [
  {q:'What are joints?', opts:['Places where two or more bones meet','Cords that connect muscle to bone','Tiny bumps on the tongue','Layers of the skin'], a:'Places where two or more bones meet', ex:'Joints are the places where two or more bones meet.'},
  {q:'How many types of joints are there?', opts:['3','2','5','206'], a:'3', ex:'Fixed, semi-flexible and flexible.'},
  {q:'Which joints do not allow movement?', opts:['Fixed joints','Flexible joints','Semi-flexible joints','Knee joints'], a:'Fixed joints', ex:'Fixed joints do not allow movement.'},
  {q:'The bones of the skull have…', opts:['fixed joints','flexible joints','semi-flexible joints','ligaments only'], a:'fixed joints', ex:'Fixed joints: the bones of the skull.'},
  {q:'Which joints allow very small movements?', opts:['Semi-flexible joints','Fixed joints','Flexible joints','Skull joints'], a:'Semi-flexible joints', ex:'Semi-flexible joints allow very small movements.'},
  {q:'The vertebrae in our spine have…', opts:['semi-flexible joints','fixed joints','flexible joints','no joints'], a:'semi-flexible joints', ex:'Semi-flexible: the vertebrae in our spine.'},
  {q:'Which one is a flexible joint?', opts:['Knee','Skull','Vertebrae','Sternum'], a:'Knee', ex:'Flexible joints: elbow, shoulder, knee.'},
  {q:'Flexible joints allow…', opts:['a wide range of movement','no movement','very small movements','only sound'], a:'a wide range of movement', ex:'Flexible joints allow a wide range of movement.'},
  {q:'What connects bone to bone at joints?', opts:['Ligaments','Tendons','Muscles','Nerves'], a:'Ligaments', ex:'Ligaments connect bone to bone.'},
  {q:'Ligaments are tough, … bands.', opts:['elastic','non-elastic','liquid','colored'], a:'elastic', ex:'Ligaments: tough, elastic bands.'}
];

const ARTIC_ESCRIBE = [
  {q:'The places where two or more bones meet are called ___.', acc:['joints','joint'], show:'joints', ex:'Joints: where bones meet.'},
  {q:'Joints that do not allow movement (the skull) are ___ joints.', acc:['fixed'], show:'fixed', ex:'Fixed joints.'},
  {q:'Joints that allow very small movements (the vertebrae) are ___ joints.', acc:['semi-flexible','semi flexible','semiflexible'], show:'semi-flexible', ex:'Semi-flexible joints.'},
  {q:'Joints that allow a wide range of movement (elbow, shoulder, knee) are ___ joints.', acc:['flexible'], show:'flexible', ex:'Flexible joints.'},
  {q:'Tough, elastic bands that connect bone to bone at joints are ___.', acc:['ligaments','ligament'], show:'ligaments', ex:'Ligaments.'},
  {q:'A fixed joint: the bones of the ___.', acc:['skull','the skull'], show:'skull', ex:'The skull has fixed joints.'},
  {q:'A semi-flexible joint: the ___ in our spine.', acc:['vertebrae','vertebra'], show:'vertebrae', ex:'The vertebrae have semi-flexible joints.'},
  {q:'Flexible joints: the elbow, the shoulder and the ___.', acc:['knee','the knee'], show:'knee', ex:'Elbow, shoulder, knee.'},
  {q:'Ligaments connect bone to ___.', acc:['bone'], show:'bone', ex:'Bone to bone.'}
];

const ARTIC_BINS = [
  {q:'What type of joint is it?', bins:['Fixed','Semi-flexible','Flexible'], items:[{t:'Bones of the skull',b:0},{t:'No movement',b:0},{t:'Vertebrae in the spine',b:1},{t:'Very small movements',b:1},{t:'Elbow',b:2},{t:'Shoulder',b:2},{t:'Knee',b:2},{t:'Wide range of movement',b:2}]},
  {q:'What type of joint is it?', bins:['Fixed','Semi-flexible','Flexible'], items:[{t:'Rigid connection',b:0},{t:'Skull bones',b:0},{t:'Limited flex',b:1},{t:'Joints of the spine',b:1},{t:'Freely movable',b:2},{t:'Bending the knee to kick',b:2},{t:'Bending the elbow',b:2},{t:'Moving the arm at the shoulder',b:2}]}
];

// ===== 10. Muscles and tendons =====
const MUSC_MC = [
  {q:'Can bones move on their own?', opts:['No, they need muscles','Yes, always','Only the skull','Only at night'], a:'No, they need muscles', ex:'Bones cannot move on their own. They need muscles.'},
  {q:'Muscles are soft, … organs.', opts:['elastic','hard','liquid','clear'], a:'elastic', ex:'Muscles are soft, elastic organs.'},
  {q:'When a muscle contracts, it…', opts:['shortens','lengthens','breaks','disappears'], a:'shortens', ex:'Contract = shorten.'},
  {q:'When a muscle relaxes, it…', opts:['lengthens','shortens','gets hard','turns into bone'], a:'lengthens', ex:'Relax = lengthen.'},
  {q:'Which muscles are in the chest?', opts:['Pectorals','Calves','Quadriceps','Triceps'], a:'Pectorals', ex:'The pectorals are in the chest.'},
  {q:'Which muscles are in the belly?', opts:['Abdominals','Biceps','Pectorals','Calves'], a:'Abdominals', ex:'The abdominals are in the belly.'},
  {q:'Which muscle is at the front of the upper arm?', opts:['Biceps','Triceps','Quadriceps','Calves'], a:'Biceps', ex:'The biceps is at the front of the upper arm.'},
  {q:'Which muscle is at the back of the upper arm?', opts:['Triceps','Biceps','Pectorals','Abdominals'], a:'Triceps', ex:'The triceps is at the back of the upper arm.'},
  {q:'Which muscles are at the front of the thigh?', opts:['Quadriceps','Calves','Biceps','Pectorals'], a:'Quadriceps', ex:'The quadriceps are at the front of the thigh.'},
  {q:'Which muscles are at the back of the lower leg?', opts:['Calves','Quadriceps','Triceps','Abdominals'], a:'Calves', ex:'The calves are at the back of the lower leg.'},
  {q:'What connects muscle to bone?', opts:['Tendons','Ligaments','Joints','Nerves'], a:'Tendons', ex:'Tendons connect muscle to bone.'},
  {q:'Tendons are strong, … cords.', opts:['non-elastic','elastic','soft','liquid'], a:'non-elastic', ex:'Tendons are strong, non-elastic cords.'},
  {q:'When a muscle contracts, it pulls the tendon, which pulls the…', opts:['bone','skin','nerve','brain'], a:'bone', ex:'The tendon pulls the bone to make it move.'}
];

const MUSC_ESCRIBE = [
  {q:'Bones cannot move on their own. They need ___.', acc:['muscles','muscle'], show:'muscles', ex:'They need muscles.'},
  {q:'When a muscle gets shorter, it ___.', acc:['contracts','contract'], show:'contracts', ex:'Contract = shorten.'},
  {q:'When a muscle gets longer, it ___.', acc:['relaxes','relax'], show:'relaxes', ex:'Relax = lengthen.'},
  {q:'The muscles of the chest are the ___.', acc:['pectorals','the pectorals','pectoral'], show:'pectorals', ex:'Pectorals: chest.'},
  {q:'The muscles of the belly are the ___.', acc:['abdominals','the abdominals','abdominal'], show:'abdominals', ex:'Abdominals: belly.'},
  {q:'The muscles at the front of the thigh are the ___.', acc:['quadriceps','the quadriceps'], show:'quadriceps', ex:'Quadriceps: thigh.'},
  {q:'The muscles at the back of the lower leg are the ___.', acc:['calves','the calves','calf'], show:'calves', ex:'Calves: lower leg.'},
  {q:'The muscle at the front of the upper arm is the ___.', acc:['biceps','the biceps'], show:'biceps', ex:'Biceps: front of the arm.'},
  {q:'The muscle at the back of the upper arm is the ___.', acc:['triceps','the triceps'], show:'triceps', ex:'Triceps: back of the arm.'},
  {q:'Strong, non-elastic cords that connect muscle to bone are ___.', acc:['tendons','tendon'], show:'tendons', ex:'Tendons.'},
  {q:'Tendons connect muscle to ___.', acc:['bone','bones'], show:'bone', ex:'Muscle to bone.'}
];

const MUSC_BINS = [
  {q:'Tendon or ligament?', bins:['Tendon','Ligament'], items:[{t:'Connects muscle to bone',b:0},{t:'Strong, non-elastic cord',b:0},{t:'Pulls the bone when a muscle contracts',b:0},{t:'Connects bone to bone',b:1},{t:'Elastic band',b:1},{t:'Wraps around joints',b:1}]},
  {q:'Muscle, tendon or bone?', bins:['Muscle','Tendon','Bone'], items:[{t:'Soft and stretchy',b:0},{t:'Contracts and relaxes',b:0},{t:'Connects muscle to bone',b:1},{t:'Strong, non-elastic cord',b:1},{t:'Hard, gives our body shape',b:2},{t:'Acts as a lever',b:2},{t:'Protects soft organs',b:2}]},
  {q:'Elastic or not elastic?', bins:['Elastic','Not elastic'], items:[{t:'Muscle',b:0},{t:'Ligament',b:0},{t:'Biceps',b:0},{t:'Tendon',b:1},{t:'Bone',b:1},{t:'Femur',b:1}]}
];

// ===== 11. Antagonistic pairs: the arm =====
const BRAZO_MC = [
  {q:'Muscles work in antagonistic pairs. This means…', opts:['opposite teams','the same team','one muscle alone','bones with no muscles'], a:'opposite teams', ex:'Antagonistic pairs = opposite teams.'},
  {q:'When one muscle contracts, the opposite muscle…', opts:['relaxes','contracts too','breaks','disappears'], a:'relaxes', ex:'When one contracts, the opposite one relaxes.'},
  {q:'To bend (flex) your elbow, which muscle contracts?', opts:['Biceps','Triceps','Calves','Pectorals'], a:'Biceps', ex:'To bend: the biceps contracts.'},
  {q:'To bend (flex) your elbow, what does the triceps do?', opts:['It relaxes','It contracts','It breaks','It pulls the skull'], a:'It relaxes', ex:'The triceps relaxes (gets long and soft).'},
  {q:'To straighten (extend) your elbow, which muscle contracts?', opts:['Triceps','Biceps','Abdominals','Quadriceps'], a:'Triceps', ex:'To straighten: the triceps contracts.'},
  {q:'To straighten (extend) your elbow, what does the biceps do?', opts:['It relaxes','It contracts','It gets short and hard','It moves the knee'], a:'It relaxes', ex:'The biceps relaxes.'},
  {q:'A muscle that contracts gets…', opts:['short and hard','long and soft','wet and cold','clear and thin'], a:'short and hard', ex:'Contracts: gets short and hard.'},
  {q:'A muscle that relaxes gets…', opts:['long and soft','short and hard','hot and rough','bigger and longer bones'], a:'long and soft', ex:'Relaxes: gets long and soft.'},
  {q:'Which two muscles are the antagonistic pair of the arm?', opts:['Biceps and triceps','Calves and quadriceps','Pectorals and abdominals','Biceps and calves'], a:'Biceps and triceps', ex:'The arm example: biceps and triceps.'},
  {q:'Mia lifts a cup to her mouth. Which muscle contracts?', opts:['Biceps','Triceps','Calves','Abdominals'], a:'Biceps', ex:'She bends her elbow: the biceps contracts.'}
];

const BRAZO_ESCRIBE = [
  {q:'Muscles work in ___ pairs (opposite teams).', acc:['antagonistic'], show:'antagonistic', ex:'Antagonistic pairs.'},
  {q:'To bend (flex) your elbow, your <b>___</b> contracts.', acc:['biceps','the biceps'], show:'biceps', ex:'Biceps contracts, triceps relaxes.'},
  {q:'To bend (flex) your elbow, your triceps ___.', acc:['relaxes','relax'], show:'relaxes', ex:'Biceps contracts, triceps relaxes.'},
  {q:'To straighten (extend) your elbow, your <b>___</b> contracts.', acc:['triceps','the triceps'], show:'triceps', ex:'Triceps contracts, biceps relaxes.'},
  {q:'To straighten (extend) your elbow, your biceps ___.', acc:['relaxes','relax'], show:'relaxes', ex:'Triceps contracts, biceps relaxes.'},
  {q:'Another word for bend is ___.', acc:['flex'], show:'flex', ex:'Bend (flex).'},
  {q:'Another word for straighten is ___.', acc:['extend'], show:'extend', ex:'Straighten (extend).'},
  {q:'When one muscle contracts, the opposite muscle ___.', acc:['relaxes','relax'], show:'relaxes', ex:'Opposite teams.'}
];

const BRAZO_BINS = [
  {q:'Which muscle contracts?', bins:['Biceps contracts (bend)','Triceps contracts (straighten)'], items:[{t:'Lift a cup to your mouth',b:0},{t:'Bend your elbow',b:0},{t:'Touch your shoulder with your hand',b:0},{t:'Show your strong arm',b:0},{t:'Straighten your arm',b:1},{t:'Push a door open',b:1},{t:'Reach out to press a button',b:1},{t:'Push yourself up from the floor',b:1}]},
  {q:'Which muscle contracts?', bins:['Biceps contracts (bend)','Triceps contracts (straighten)'], items:[{t:'Bring an apple to your mouth',b:0},{t:'Flex your elbow',b:0},{t:'Pull a bag up to your chest',b:0},{t:'Extend your elbow',b:1},{t:'Stretch your arm out',b:1},{t:'Push a heavy box away',b:1}]}
];

const TENDON_ORDEN = [
  {q:'Put how muscles create movement in order', items:['Muscle contracts','Pulls the tendon','Pulls the bone','Movement'], ex:'The muscle contracts, pulls the tendon, the tendon pulls the bone and the body moves.'},
  {q:'Put how muscles create movement in order', items:['Brain sends an order','Muscle gets shorter','Tendon pulls bone','Bone moves'], ex:'The brain sends orders to the muscles; the muscle contracts and the tendon pulls the bone.'},
  {q:'Put how muscles create movement in order', items:['Muscle','Tendon','Bone','Movement'], ex:'Muscle → tendon → bone → movement.'}
];

// ===== 12. Healthy habits =====
const HABITO_MC = [
  {q:'How should you carry your backpack?', opts:['On both shoulders','On one shoulder','In one hand','On your head'], a:'On both shoulders', ex:'Carry your backpack on both shoulders.'},
  {q:'How should you sit?', opts:['With your back straight against the chair','Bent forward over the desk','Lying on the chair','With your back twisted'], a:'With your back straight against the chair', ex:'Sit with your back straight against the chair support.'},
  {q:'How should the backpack straps be?', opts:['Snug, not too tight','Very loose','Very tight','On one side only'], a:'Snug, not too tight', ex:'Straps snug, not too tight.'},
  {q:'What should you wear when skating?', opts:['A helmet and knee pads','Headphones','Sunglasses only','Nothing'], a:'A helmet and knee pads', ex:'Wear helmets and knee pads when skating.'},
  {q:'Which one is protective gear?', opts:['Elbow pads','A backpack','Headphones','A lollipop'], a:'Elbow pads', ex:'Protective gear: helmet, elbow pads, knee pads.'},
  {q:'Listening to music at a high volume can damage your…', opts:['eardrum','retina','femur','tongue'], a:'eardrum', ex:'Avoid high volumes: it protects the eardrum.'},
  {q:'What should you never look at directly?', opts:['The sun','A book','A tree','The sky at night'], a:'The sun', ex:'Do not look directly at the sun.'},
  {q:'What should you do when you use screens?', opts:['Take breaks','Use them for hours without breaks','Get very close','Turn the light off'], a:'Take breaks', ex:'Do not spend too much screen time without breaks.'},
  {q:'Why do we warm up before sports?', opts:['To prevent muscle tears or joint sprains','To get tired faster','To grow taller','To hear better'], a:'To prevent muscle tears or joint sprains', ex:'Always warm up before sports.'},
  {q:'Which food is rich in calcium?', opts:['Milk','Chips','Lollipops','Coffee'], a:'Milk', ex:'Calcium: milk, cheese, broccoli.'},
  {q:'Where do we get vitamin D?', opts:['From healthy sunlight','From loud music','From screens','From coffee'], a:'From healthy sunlight', ex:'Get healthy sunlight for vitamin D.'},
  {q:'Calcium and vitamin D help to build…', opts:['strong bones','loud sounds','big screens','long hair'], a:'strong bones', ex:'They build strong bones.'},
  {q:'Which group has foods with calcium?', opts:['Milk, cheese, yogurt','Chips, pretzels, crisps','Lemon, lime, coffee','Cake, lollipop, doughnut'], a:'Milk, cheese, yogurt', ex:'Milk, yogurt and cheese have calcium.'}
];

const HABITO_ESCRIBE = [
  {q:'Carry your backpack on ___ shoulders.', acc:['both','two','both of your'], show:'both', ex:'On both shoulders.'},
  {q:'Sit with your back ___ against the chair support.', acc:['straight'], show:'straight', ex:'Back straight.'},
  {q:'When skating, wear a ___ and knee pads.', acc:['helmet','helmets'], show:'helmet', ex:'Helmet, elbow pads and knee pads.'},
  {q:'Avoid music with headphones at high volumes: it protects the ___.', acc:['eardrum','the eardrum','ear drum','ears'], show:'eardrum', ex:'Keep the volume low.'},
  {q:'Do not look directly at the ___.', acc:['sun','the sun'], show:'sun', ex:'Never look directly at the sun.'},
  {q:'Always ___ before sports to prevent muscle tears.', acc:['warm up','warm-up','warmup'], show:'warm up', ex:'Warm up before sports.'},
  {q:'Eat foods rich in ___ (milk, cheese, broccoli) to build strong bones.', acc:['calcium'], show:'calcium', ex:'Calcium builds strong bones.'},
  {q:'Get healthy sunlight for <b>vitamin ___</b>.', acc:['d','vitamin d'], show:'D', ex:'Vitamin D.'},
  {q:'Keep the music volume ___.', acc:['low'], show:'low', ex:'Keep the volume low.'},
  {q:'Do not spend too much ___ time without breaks.', acc:['screen'], show:'screen', ex:'Take screen breaks.'}
];

const HABITO_SWIPE = [
  {pre:'Healthy habit?', w:'Carrying the backpack on one shoulder', tr:'good for your back', ok:false, ex:'Use both shoulders and keep your back straight.'},
  {pre:'Healthy habit?', w:'Carrying the backpack on both shoulders', tr:'good for your back', ok:true, ex:'Wear it on both shoulders.'},
  {pre:'Healthy habit?', w:'Sitting with your back straight against the chair', tr:'good for your back', ok:true, ex:'Sit with your back straight against the chair support.'},
  {pre:'Healthy habit?', w:'Skating without a helmet', tr:'safe', ok:false, ex:'Wear helmets and knee pads when skating.'},
  {pre:'Healthy habit?', w:'Wearing knee pads and elbow pads to skate', tr:'safe', ok:true, ex:'Gear up, stay safe!'},
  {pre:'Healthy habit?', w:'Listening to music very loud with headphones', tr:'good for your ears', ok:false, ex:'High volumes damage the eardrum. Keep it low.'},
  {pre:'Healthy habit?', w:'Keeping the volume low', tr:'good for your ears', ok:true, ex:'Protect your ears today and every day!'},
  {pre:'Healthy habit?', w:'Looking directly at the sun', tr:'good for your eyes', ok:false, ex:'Never look directly at the sun.'},
  {pre:'Healthy habit?', w:'Hours of screen time without breaks', tr:'good for your eyes', ok:false, ex:'Take breaks from screens.'},
  {pre:'Healthy habit?', w:'Warming up before sports', tr:'prevents muscle tears', ok:true, ex:'Warm up to prevent muscle tears or joint sprains.'},
  {pre:'Healthy habit?', w:'Starting a race with no warm-up', tr:'good for your muscles', ok:false, ex:'Always warm up before sports.'},
  {pre:'Healthy habit?', w:'Drinking milk and eating cheese', tr:'good for your bones', ok:true, ex:'Calcium builds strong bones.'},
  {pre:'Healthy habit?', w:'Getting some healthy sunlight', tr:'gives you vitamin D', ok:true, ex:'Sunlight gives vitamin D for strong bones.'},
  {pre:'Healthy habit?', w:'Backpack straps very loose', tr:'good posture', ok:false, ex:'Straps snug, not too tight.'}
];
