-- ============================================================================
-- Musée du Futur — Données de démonstration (Seed)
-- Note : Toutes les œuvres, dates prospectives et archives présentées ci-dessous
-- sont des créations fictives et spéculatives conçues pour ce POC muséal.
-- ============================================================================

-- Expositions (4 expositions publiées + 1 brouillon pour illustrer la gestion de statut)
INSERT INTO public.exhibitions (id, title, slug, description, cover_image_url, category, status)
VALUES
  (
    '11111111-1111-4111-8111-111111111101',
    'Les origines de l''intelligence artificielle',
    'origines-intelligence-artificielle',
    'Une traversée spéculative depuis les automates logiques proto-numériques jusqu''aux architectures neuromorphiques synthétiques. Cette exposition fictive retrace comment les premiers modèles de raisonnement symbolique, les réseaux photoniques et les mémoires cristallines ont redéfini la frontière entre calcul mécanique et cognition artificielle.',
    '/images/expo-ia.svg',
    'Intelligence Artificielle',
    'published'
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'L''exploration spatiale du futur',
    'exploration-spatiale-du-futur',
    'Des voiles solaires en graphène aux stations relais cryogéniques déployées au-delà de l''héliopause, cette galerie prospective imagine les instruments de navigation interstellaire du XXIIe siècle. Chaque artefact fictif documente un défi d''ingénierie face au vide, aux radiations cosmiques et au temps profond.',
    '/images/expo-espace.svg',
    'Aérospatial & Cosmos',
    'published'
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Les civilisations de demain',
    'civilisations-de-demain',
    'Comment habiter une planète en mutation climatique et concevoir des cités régénératives ? Cette exposition d''anticipation présente des maquettes d''arcologies flottantes, des biosphères symbiotiques et des protocoles de gouvernance écologique issus d''un corpus narratif prospectif.',
    '/images/expo-civilisations.svg',
    'Sociétés & Écologie',
    'published'
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'L''humanité à l''ère des technologies immersives',
    'humanite-technologies-immersives',
    'Interfaces neurales non invasives, prismes holo-sensoriels et archives mnésiques partagées : cette galerie explore la métamorphose de la perception humaine. Les œuvres fictives interrogent la mémoire, l''empathie augmentée et l''éthique de la présence virtuelle.',
    '/images/expo-immersif.svg',
    'Interfaces & Cognition',
    'published'
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Archives quantiques et cryptographie post-humaine',
    'archives-quantiques-post-humaines',
    'Exposition en cours de curation consacrée aux mémoires topologiques et aux protocoles de préservation du savoir sur des échelles millénaires (dossier fictif en préparation).',
    '/images/expo-quantique.svg',
    'Physique & Calcul',
    'draft'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  category = EXCLUDED.category,
  status = EXCLUDED.status;

-- ============================================================================
-- Œuvres (3+ œuvres par exposition principale, descriptions riches pour RAG)
-- ============================================================================
INSERT INTO public.artifacts (id, exhibition_id, title, description, category, historical_period, image_url, metadata)
VALUES
  -- Expo 1 : Les origines de l'intelligence artificielle
  (
    '22222222-2222-4222-8222-222222222101',
    '11111111-1111-4111-8111-111111111101',
    'Perceptron Optique Mark-IV (Réplique Spéculative)',
    'Œuvre fictive imaginée comme un chaînon manquant entre l''électronique analogique des années 1960 et le calcul photonique. Doté de 512 lentilles de quartz taillées à la main et de potentiomètres motorisés en laiton, ce dispositif spéculatif pondérait des faisceaux lumineux pour classer des motifs géométriques simples sans recourir au silicium.',
    'Calculateur Analogique',
    'Ère Proto-Neuronale (v. 1964, fiction)',
    '/images/artifact-perceptron.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Laiton brossé", "Quartz optique", "Fibre de verre"], "dimensions": "140 × 95 × 80 cm", "createur_fictif": "Atelier Cybernétique de Genève", "indice_conservation": "A-014", "mots_cles": ["perceptron", "photonique", "apprentissage analogique"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222102',
    '11111111-1111-4111-8111-111111111101',
    'Matrice Synaptique en Cristal de Silice',
    'Dans cette création muséale fictive, la mémoire d''un réseau neuronal de quatrième génération est gravée par laser femtoseconde à l''intérieur d''un monocristal de silice dopé au néodyme. Chaque nœud lumineux représente une couche d''attention figée dans le verre, illustrant la transition d''un logiciel volatile vers une architecture matérielle pérenne.',
    'Mémoire Neuromorphique',
    'Transition Silicium-Photon (v. 2042, fiction)',
    '/images/artifact-synapse.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Silice fondue", "Dopage néodyme", "Socle obsidienne"], "dimensions": "48 × 48 × 62 cm", "createur_fictif": "Consortium Lumina-9", "indice_conservation": "A-089", "mots_cles": ["neuromorphique", "cristal", "poids synaptiques"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222103',
    '11111111-1111-4111-8111-111111111101',
    'Codex du Premier Dialogue Symbolique',
    'Manuscrit composite fictif conservant les rubans perforés et les transcriptions annotées d''un moteur d''inférence linguistique imaginaire. Les marges révèlent les premières tentatives d''alignement sémantique : comment enseigner à une machine l''ambiguïté poétique, la métaphore et le doute méthodique.',
    'Archive Algorithmique',
    'Âge Symbolique (v. 1978, fiction)',
    '/images/artifact-codex.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Papier synthétique", "Encre conductrice", "Verre blindé"], "dimensions": "65 × 45 × 12 cm", "createur_fictif": "Institut Turing-Lovelace (fictif)", "indice_conservation": "A-103", "mots_cles": ["langage naturel", "inférence", "alignement"]}'::jsonb
  ),

  -- Expo 2 : L'exploration spatiale du futur
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111102',
    'Voile Solaire Hélios-IX en Graphène Tissé',
    'Segment authentifié d''une œuvre d''anticipation spatiale : une membrane ultrafine de 4 nanomètres d''épaisseur capable de réfléchir 99,4 % du flux photonique stellaire. Pliée selon un motif Miura-ori, elle aurait permis à des sondes automatisées d''atteindre le nuage d''Oort sans carburant chimique.',
    'Propulsion Photonique',
    'Expansion Héliosphérique (v. 2088, fiction)',
    '/images/artifact-voile.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Graphène multicouche", "Titane aérospatial", "Nitrure de bore"], "dimensions": "210 × 180 × 35 cm", "createur_fictif": "Chantiers Orbitaux L4", "indice_conservation": "S-204", "mots_cles": ["voile solaire", "graphène", "nuage d''Oort"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    'Capsule Relais Cryogénique « Borealis-7 »',
    'Artefact prospectif conçu comme balise de communication interstellaire. Sa coque en céramique ablative protège un oscillateur atomique refroidi par rayonnement passif, chargé d''émettre des paquets de données scientifiques vers la Terre durant plusieurs siècles sans maintenance humaine.',
    'Télécommunications Spatiales',
    'Ère Interstellaire Précoce (v. 2115, fiction)',
    '/images/artifact-capsule.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Céramique SiC", "Carbone tressé", "Alliage cryogénique"], "dimensions": "125 × 82 × 82 cm", "createur_fictif": "Agence Astro-Polaire (fictive)", "indice_conservation": "S-311", "mots_cles": ["relais orbital", "cryogénie", "horloge atomique"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'Astrolabe Gravitationnel de Lagrange',
    'Instrument de navigation spéculative mesurant les micro-variations du potentiel gravitationnel autour des points de Lagrange. Présenté sous forme de sphère armillaire magnétique en suspension, cet objet fictif servait de compas de secours lorsque les liaisons optiques avec le système interne étaient interrompues.',
    'Astrodynamique',
    'Navigation Profonde (v. 2140, fiction)',
    '/images/artifact-astrolabe.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Supraconducteur YBCO", "Verre borosilicate", "Alliage cobalt"], "dimensions": "75 × 75 × 90 cm", "createur_fictif": "Observatoire de Cérès (fictif)", "indice_conservation": "S-418", "mots_cles": ["astrolabe", "Lagrange", "gravimétrie"]}'::jsonb
  ),

  -- Expo 3 : Les civilisations de demain
  (
    '22222222-2222-4222-8222-222222222301',
    '11111111-1111-4111-8111-111111111103',
    'Biosphère Symbiotique « Thalassa-03 »',
    'Modèle architectural fictif d''un écosystème urbain marin autonome. À l''intérieur d''une sphère de verre minéralisé, des récifs bio-imprimés abritent des algues bioluminescentes et des réseaux mycéliens capables de filtrer les eaux côtières tout en produisant de la bioélectricité pour un quartier entier.',
    'Architecture Régénérative',
    'Ère Symbiocène (v. 2095, fiction)',
    '/images/artifact-biosphere.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Bio-verre minéral", "Mycélium calcifié", "Polymère marin"], "dimensions": "110 × 110 × 110 cm", "createur_fictif": "Atelier Pélagos (fictif)", "indice_conservation": "C-112", "mots_cles": ["arcologie", "bioluminescence", "symbiose"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222302',
    '11111111-1111-4111-8111-111111111103',
    'Nœud d''Arcologie Atmosphérique « Aether-Dome »',
    'Maquette spéculative d''une tour-forêt stratifiée qui capture l''humidité atmosphérique et séquestre le carbone dans des briques de basalte vivant. Ce fragment fictif illustre une urbanisation réversible : chaque module structurel peut être démonté et réabsorbé par le sol en moins de vingt ans.',
    'Urbanisme Prospectif',
    'Transition Post-Carbone (v. 2076, fiction)',
    '/images/artifact-arcologie.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Basalte imprimé", "Fibre de lin", "Résine biosourcée"], "dimensions": "190 × 85 × 85 cm", "createur_fictif": "Collectif Bio-Tectonique", "indice_conservation": "C-207", "mots_cles": ["arcologie", "capture carbone", "urbanisme"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222303',
    '11111111-1111-4111-8111-111111111103',
    'Tablette de Gouvernance Polycentrique',
    'Objet civique imaginaire utilisé lors d''assemblées citoyennes bio-régionales. Cette surface tactile en céramique piézoélectrique visualise en temps réel l''impact écologique de chaque décision collective sur les bassins versants, la biodiversité et les budgets énergétiques locaux.',
    'Design Civique',
    'Démocratie Écologique (v. 2104, fiction)',
    '/images/artifact-tablette.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Céramique piézoélectrique", "Cuivre recyclé", "Verre saphir"], "dimensions": "90 × 60 × 8 cm", "createur_fictif": "Assemblée des Bassins (fictive)", "indice_conservation": "C-319", "mots_cles": ["gouvernance", "communs", "écologie"]}'::jsonb
  ),

  -- Expo 4 : L'humanité à l'ère des technologies immersives
  (
    '22222222-2222-4222-8222-222222222401',
    '11111111-1111-4111-8111-111111111104',
    'Visière Holo-Photonique « Iris-V »',
    'Prototype fictif d''interface optique à champ lumineux direct. Au lieu de projeter des pixels sur un écran plat, deux prismes en niobate de lithium modulent la phase des photons pour superposer des sculptures numériques indiscernables de la matière physique dans le champ visuel naturel.',
    'Optique Immersive',
    'Ère Holo-Spatialisée (v. 2058, fiction)',
    '/images/artifact-casque.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Carbone mat", "Niobate de lithium", "Titane"], "dimensions": "24 × 19 × 11 cm", "createur_fictif": "Laboratoire Prismes & Sens", "indice_conservation": "I-045", "mots_cles": ["champ lumineux", "holographie", "perception"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222402',
    '11111111-1111-4111-8111-111111111104',
    'Diapason Haptique de Résonance Empathique',
    'Sculpture interactive fictive traduisant les rythmes cardiaques et respiratoires de visiteurs distants en micro-ondes ultrasonores palpables dans l''air. L''œuvre explore la possibilité d''une présence corporelle à distance sans avatar visuel ni caméra.',
    'Interaction Sensorielle',
    'Communication Post-Écran (v. 2069, fiction)',
    '/images/artifact-diapason.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Aluminium anodisé", "Transducteurs piézo", "Quartz"], "dimensions": "55 × 55 × 135 cm", "createur_fictif": "Studio Haptica-Nord", "indice_conservation": "I-118", "mots_cles": ["haptique", "ultrasons", "empathie"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222403',
    '11111111-1111-4111-8111-111111111104',
    'Urne Mnésique « Echo-Chamber »',
    'Dispositif d''archivage narratif fictif permettant de conserver des récits oraux multilingues dans un champ acoustique spatialisé. Chaque visiteur qui s''approche entend un fragment d''histoire reconstruit dans son acoustique d''origine, questionnant la frontière entre souvenir vécu et mémoire synthétique.',
    'Patrimoine Immersif',
    'Archivage Sensoriel (v. 2092, fiction)',
    '/images/artifact-urne.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Verre fumé soufflé", "Alliage acoustique", "Fibre optique"], "dimensions": "70 × 70 × 98 cm", "createur_fictif": "Fondation Mémoire Vive (fictive)", "indice_conservation": "I-260", "mots_cles": ["mémoire", "acoustique spatiale", "patrimoine"]}'::jsonb
  ),

  -- Expo 5 (Draft)
  (
    '22222222-2222-4222-8222-222222222501',
    '11111111-1111-4111-8111-111111111105',
    'Sceau Topologique de Majorana (Maquette)',
    'Pièce préparatoire fictive illustrant la protection d''états quantiques par tressage topologique dans un cryostat miniature.',
    'Calcul Quantique',
    'Ère Post-Quantique (v. 2120, fiction)',
    '/images/artifact-quantique.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Or pur", "InSb", "Quartz"], "dimensions": "40 × 40 × 55 cm", "indice_conservation": "Q-001"}'::jsonb
  )
ON CONFLICT (id) DO UPDATE SET
  exhibition_id = EXCLUDED.exhibition_id,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  historical_period = EXCLUDED.historical_period,
  image_url = EXCLUDED.image_url,
  metadata = EXCLUDED.metadata;

-- ============================================================================
-- Documents de démonstration (prêts pour le futur pipeline d'extraction & RAG)
-- ============================================================================
INSERT INTO public.documents (id, exhibition_id, artifact_id, title, description, file_url, file_type, content, processing_status)
VALUES
  (
    '33333333-3333-4333-8333-333333333101',
    '11111111-1111-4111-8111-111111111101',
    NULL,
    'Dossier curatorial — Genèse de l''IA spéculative (Corpus fictif)',
    'Note de synthèse muséale décrivant la chronologie fictive des architectures de calcul optique et neuromorphique présentées dans la galerie.',
    '/documents/dossier-origines-ia.txt',
    'txt',
    NULL,
    'uploaded'
  ),
  (
    '33333333-3333-4333-8333-333333333102',
    '11111111-1111-4111-8111-111111111101',
    '22222222-2222-4222-8222-222222222101',
    'Notice technique — Perceptron Optique Mark-IV',
    'Spécifications fictives du banc optique à 512 lentilles de quartz et schémas de calibration du faisceau.',
    '/documents/notice-perceptron-mark-iv.txt',
    'txt',
    NULL,
    'uploaded'
  ),
  (
    '33333333-3333-4333-8333-333333333201',
    '11111111-1111-4111-8111-111111111102',
    '22222222-2222-4222-8222-222222222201',
    'Rapport d''ingénierie fictif — Voile Solaire Hélios-IX',
    'Analyse prospective de la tenue mécanique des membranes en graphène soumises aux vents solaires.',
    '/documents/rapport-voile-helios-ix.txt',
    'txt',
    NULL,
    'uploaded'
  ),
  (
    '33333333-3333-4333-8333-333333333301',
    '11111111-1111-4111-8111-111111111103',
    NULL,
    'Manifeste des Cités Symbiotiques (Archive fictive)',
    'Texte spéculatif sur les principes d''architecture régénérative et de gouvernance des communs écologiques.',
    '/documents/manifeste-cites-symbiotiques.txt',
    'txt',
    NULL,
    'uploaded'
  )
ON CONFLICT (id) DO UPDATE SET
  exhibition_id = EXCLUDED.exhibition_id,
  artifact_id = EXCLUDED.artifact_id,
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  file_url = EXCLUDED.file_url,
  file_type = EXCLUDED.file_type,
  processing_status = EXCLUDED.processing_status;
