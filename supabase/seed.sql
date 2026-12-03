-- ============================================================================
-- MUSEUM 2006–2046 — Données de démonstration (Seed)
-- Note : Les jalons 2006–2025 retracent des évolutions historiques documentées ;
-- les jalons et œuvres 2026–2046 constituent des scénarios spéculatifs fictifs.
-- ============================================================================

INSERT INTO public.exhibitions (
  id, title, slug, description, cover_image_url, category, status,
  era_start, era_end, zone_code, is_speculative, map_x, map_y
)
VALUES
  (
    '11111111-1111-4111-8111-111111111106',
    'La révolution numérique et mobile (2006–2020)',
    'revolution-numerique-mobile',
    'Comment l''informatique en nuage, les smartphones et les réseaux sociaux ont connecté plus de la moitié de l''humanité en moins de quinze ans. Cette galerie documente les bascules technologiques majeures qui ont préparé l''avènement de l''IA contemporaine.',
    '/images/expo-digital.svg',
    'Histoire Numérique',
    'published',
    2006, 2020, 'DIGITAL REVOLUTION', false, 18, 30
  ),
  (
    '11111111-1111-4111-8111-111111111101',
    'Les origines de l''intelligence artificielle',
    'origines-intelligence-artificielle',
    'De l''apprentissage profond des années 2010 aux modèles génératifs puis aux calculateurs photoniques spéculatifs. Cette galerie mêle repères historiques de l''IA et projections matérielles sur les architectures cognitives de demain.',
    '/images/expo-ia.svg',
    'Intelligence Artificielle',
    'published',
    2016, 2030, 'AI LAB', true, 36, 66
  ),
  (
    '11111111-1111-4111-8111-111111111104',
    'L''humanité à l''ère des technologies immersives',
    'humanite-technologies-immersives',
    'Interfaces neurales non invasives, prismes holo-sensoriels et archives mnésiques partagées : cette galerie explore la métamorphose de la perception humaine entre 2026 et 2035 à travers des dispositifs spéculatifs.',
    '/images/expo-immersif.svg',
    'Interfaces & Cognition',
    'published',
    2026, 2035, 'HUMANITY & TECHNOLOGY', true, 54, 28
  ),
  (
    '11111111-1111-4111-8111-111111111102',
    'L''exploration spatiale du futur',
    'exploration-spatiale-du-futur',
    'Des voiles solaires en graphène aux stations relais cryogéniques déployées au-delà de l''héliopause, cette galerie prospective imagine les instruments de navigation interstellaire de la décennie 2036–2046.',
    '/images/expo-espace.svg',
    'Aérospatial & Cosmos',
    'published',
    2036, 2046, 'SPACE EXPLORATION', true, 72, 68
  ),
  (
    '11111111-1111-4111-8111-111111111103',
    'Les civilisations de demain',
    'civilisations-de-demain',
    'Comment habiter une planète en mutation climatique et concevoir des cités régénératives ? Cette exposition d''anticipation présente des maquettes d''arcologies flottantes, des biosphères symbiotiques et des protocoles de gouvernance écologique.',
    '/images/expo-civilisations.svg',
    'Sociétés & Écologie',
    'published',
    2031, 2042, 'FUTURE CIVILIZATIONS', true, 64, 46
  ),
  (
    '11111111-1111-4111-8111-111111111107',
    'Le monde de demain : horizon 2046',
    'monde-de-demain-2046',
    'Une traversée prospective de l''horizon 2041–2046 : communs planétaires de connaissance, architectures bio-numériques réversibles et coévolution pacifiée entre intelligence humaine et systèmes synthétiques.',
    '/images/expo-tomorrow.svg',
    'Prospective & Futurs',
    'published',
    2041, 2046, 'TOMORROW''S WORLD', true, 86, 36
  ),
  (
    '11111111-1111-4111-8111-111111111105',
    'Archives quantiques et cryptographie post-humaine',
    'archives-quantiques-post-humaines',
    'Exposition en cours de curation consacrée aux mémoires topologiques et aux protocoles de préservation du savoir sur des échelles millénaires (dossier fictif en préparation).',
    '/images/expo-quantique.svg',
    'Physique & Calcul',
    'draft',
    2041, 2046, 'AI LAB', true, 48, 82
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  slug = EXCLUDED.slug,
  description = EXCLUDED.description,
  cover_image_url = EXCLUDED.cover_image_url,
  category = EXCLUDED.category,
  status = EXCLUDED.status,
  era_start = EXCLUDED.era_start,
  era_end = EXCLUDED.era_end,
  zone_code = EXCLUDED.zone_code,
  is_speculative = EXCLUDED.is_speculative,
  map_x = EXCLUDED.map_x,
  map_y = EXCLUDED.map_y;

-- ============================================================================
-- Œuvres (Digital Revolution, AI Lab, Space, Civilizations, Immersive, Tomorrow)
-- ============================================================================
INSERT INTO public.artifacts (id, exhibition_id, title, description, category, historical_period, image_url, metadata)
VALUES
  -- Expo 6 : DIGITAL REVOLUTION (Faits documentés 2006–2020)
  (
    '22222222-2222-4222-8222-222222222601',
    '11111111-1111-4111-8111-111111111106',
    'Terminal Tactile Capacitif (Génération 2007)',
    'Pièce de référence documentant le basculement vers les interfaces multitouch de poche. En unifiant navigation web, capteurs de mouvement et boutiques applicatives, cette génération d''appareils a transformé l''accès permanent au réseau mondial.',
    'Informatique Mobile',
    '2007–2012 (Historique documenté)',
    '/images/artifact-smartphone.svg',
    '{"statut_corpus": "Fait historique documenté", "impact": "Démocratisation du web mobile", "indice_conservation": "D-007", "mots_cles": ["multitouch", "mobile", "web 2.0"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222602',
    '11111111-1111-4111-8111-111111111106',
    'Lame de Calcul Cloud & Grappe GPU (2012–2018)',
    'Architecture distribuée combinant virtualisation élastique et accélération matricielle par processeurs graphiques. Ce socle matériel a rendu possible l''entraînement massif de réseaux neuronaux profonds sur des corpus mondiaux.',
    'Infrastructure Cloud',
    '2012–2018 (Historique documenté)',
    '/images/artifact-cloud.svg',
    '{"statut_corpus": "Fait historique documenté", "impact": "Essor du deep learning et du cloud", "indice_conservation": "D-014", "mots_cles": ["cloud", "GPU", "deep learning"]}'::jsonb
  ),

  -- Expo 1 : AI LAB
  (
    '22222222-2222-4222-8222-222222222101',
    '11111111-1111-4111-8111-111111111101',
    'Perceptron Optique Mark-IV (Réplique Spéculative)',
    'Œuvre fictive imaginée comme un chaînon manquant entre l''électronique analogique et le calcul photonique. Doté de 512 lentilles de quartz, ce dispositif spéculatif pondère des faisceaux lumineux sans recourir au silicium.',
    'Calculateur Analogique',
    'Ère Proto-Neuronale (Spéculation)',
    '/images/artifact-perceptron.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Laiton brossé", "Quartz optique"], "indice_conservation": "A-014", "mots_cles": ["perceptron", "photonique", "analogique"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222102',
    '11111111-1111-4111-8111-111111111101',
    'Matrice Synaptique en Cristal de Silice',
    'Dans cette création muséale fictive, la mémoire d''un réseau neuronal est gravée par laser femtoseconde à l''intérieur d''un monocristal de silice dopé au néodyme.',
    'Mémoire Neuromorphique',
    '2026–2030 (Scénario spéculatif)',
    '/images/artifact-synapse.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Silice fondue", "Dopage néodyme"], "indice_conservation": "A-089", "mots_cles": ["neuromorphique", "cristal", "poids synaptiques"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222103',
    '11111111-1111-4111-8111-111111111101',
    'Codex du Premier Dialogue Symbolique',
    'Archive composite illustrant le passage du raisonnement symbolique aux architectures Transformer (2017) et aux modèles multimodaux génératifs (2021–2025).',
    'Archive Algorithmique',
    '2017–2025 (Repère historique & fiction)',
    '/images/artifact-codex.svg',
    '{"statut_corpus": "Archive hybride", "materiaux": ["Papier synthétique", "Encre conductrice"], "indice_conservation": "A-103", "mots_cles": ["langage naturel", "transformers", "alignement"]}'::jsonb
  ),

  -- Expo 2 : SPACE EXPLORATION
  (
    '22222222-2222-4222-8222-222222222201',
    '11111111-1111-4111-8111-111111111102',
    'Voile Solaire Hélios-IX en Graphène Tissé',
    'Segment authentifié d''une œuvre d''anticipation spatiale : une membrane ultrafine de 4 nanomètres d''épaisseur capable de réfléchir 99,4 % du flux photonique stellaire.',
    'Propulsion Photonique',
    '2036–2040 (Scénario spéculatif)',
    '/images/artifact-voile.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Graphène multicouche", "Titane"], "indice_conservation": "S-204", "mots_cles": ["voile solaire", "graphène", "nuage d''Oort"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222202',
    '11111111-1111-4111-8111-111111111102',
    'Capsule Relais Cryogénique « Borealis-7 »',
    'Artefact prospectif conçu comme balise de communication interstellaire équipée d''un oscillateur atomique refroidi par rayonnement passif.',
    'Télécommunications Spatiales',
    '2041–2046 (Scénario spéculatif)',
    '/images/artifact-capsule.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Céramique SiC", "Carbone tressé"], "indice_conservation": "S-311", "mots_cles": ["relais orbital", "cryogénie"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222203',
    '11111111-1111-4111-8111-111111111102',
    'Astrolabe Gravitationnel de Lagrange',
    'Instrument de navigation spéculative mesurant les micro-variations du potentiel gravitationnel autour des points de Lagrange.',
    'Astrodynamique',
    '2038–2044 (Scénario spéculatif)',
    '/images/artifact-astrolabe.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Supraconducteur YBCO", "Verre borosilicate"], "indice_conservation": "S-418", "mots_cles": ["astrolabe", "Lagrange"]}'::jsonb
  ),

  -- Expo 3 : FUTURE CIVILIZATIONS
  (
    '22222222-2222-4222-8222-222222222301',
    '11111111-1111-4111-8111-111111111103',
    'Biosphère Symbiotique « Thalassa-03 »',
    'Modèle architectural fictif d''un écosystème urbain marin autonome abritant des algues bioluminescentes et des réseaux mycéliens filtrants.',
    'Architecture Régénérative',
    '2035–2042 (Scénario spéculatif)',
    '/images/artifact-biosphere.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Bio-verre minéral", "Mycélium calcifié"], "indice_conservation": "C-112", "mots_cles": ["arcologie", "bioluminescence"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222302',
    '11111111-1111-4111-8111-111111111103',
    'Nœud d''Arcologie Atmosphérique « Aether-Dome »',
    'Maquette spéculative d''une tour-forêt stratifiée qui capture l''humidité atmosphérique et séquestre le carbone dans du basalte vivant.',
    'Urbanisme Prospectif',
    '2031–2036 (Scénario spéculatif)',
    '/images/artifact-arcologie.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Basalte imprimé", "Fibre de lin"], "indice_conservation": "C-207", "mots_cles": ["arcologie", "capture carbone"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222303',
    '11111111-1111-4111-8111-111111111103',
    'Tablette de Gouvernance Polycentrique',
    'Objet civique imaginaire visualisant en temps réel l''impact écologique de chaque décision collective sur les bassins versants.',
    'Design Civique',
    '2034–2040 (Scénario spéculatif)',
    '/images/artifact-tablette.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Céramique piézoélectrique", "Verre saphir"], "indice_conservation": "C-319", "mots_cles": ["gouvernance", "communs"]}'::jsonb
  ),

  -- Expo 4 : HUMANITY & TECHNOLOGY
  (
    '22222222-2222-4222-8222-222222222401',
    '11111111-1111-4111-8111-111111111104',
    'Visière Holo-Photonique « Iris-V »',
    'Prototype fictif d''interface optique à champ lumineux direct modulant la phase des photons sans écran opaque.',
    'Optique Immersive',
    '2031–2035 (Scénario spéculatif)',
    '/images/artifact-casque.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Carbone mat", "Niobate de lithium"], "indice_conservation": "I-045", "mots_cles": ["champ lumineux", "holographie"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222402',
    '11111111-1111-4111-8111-111111111104',
    'Diapason Haptique de Résonance Empathique',
    'Sculpture interactive fictive traduisant les rythmes physiologiques en micro-ondes ultrasonores palpables dans l''air.',
    'Interaction Sensorielle',
    '2028–2033 (Scénario spéculatif)',
    '/images/artifact-diapason.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Aluminium anodisé", "Quartz"], "indice_conservation": "I-118", "mots_cles": ["haptique", "ultrasons"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222403',
    '11111111-1111-4111-8111-111111111104',
    'Urne Mnésique « Echo-Chamber »',
    'Dispositif d''archivage narratif conservant des récits oraux multilingues dans un champ acoustique spatialisé.',
    'Patrimoine Immersif',
    '2032–2038 (Scénario spéculatif)',
    '/images/artifact-urne.svg',
    '{"statut_corpus": "Œuvre fictive spéculative", "materiaux": ["Verre fumé", "Fibre optique"], "indice_conservation": "I-260", "mots_cles": ["mémoire", "acoustique spatiale"]}'::jsonb
  ),

  -- Expo 7 : TOMORROW'S WORLD (2041–2046)
  (
    '22222222-2222-4222-8222-222222222701',
    '11111111-1111-4111-8111-111111111107',
    'Nœud Symbiotique Planétaire « Horizon-46 »',
    'Vision fictive de 2046 : un prisme de médiation reliant archives scientifiques ouvertes, capteurs climatiques et intelligences artificielles explicables au service des citoyens.',
    'Architecture du Savoir',
    '2041–2046 (Vision spéculative)',
    '/images/artifact-nexus.svg',
    '{"statut_corpus": "Vision spéculative fictive", "materiaux": ["Cristal photonique", "Alliage recyclé"], "indice_conservation": "T-046", "mots_cles": ["communs", "2046", "médiation IA"]}'::jsonb
  ),
  (
    '22222222-2222-4222-8222-222222222702',
    '11111111-1111-4111-8111-111111111107',
    'Graine de Mémoire Bio-Numérique',
    'Capsule spéculative encodant les bibliothèques culturelles de l''humanité sur brins d''ADN synthétique protégés dans une enveloppe minérale.',
    'Archivage Millénaire',
    '2043–2046 (Vision spéculative)',
    '/images/artifact-symbiosis.svg',
    '{"statut_corpus": "Vision spéculative fictive", "materiaux": ["ADN synthétique", "Ambre minéral"], "indice_conservation": "T-099", "mots_cles": ["ADN numérique", "patrimoine"]}'::jsonb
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
-- Documents de démonstration
-- ============================================================================
INSERT INTO public.documents (id, exhibition_id, artifact_id, title, description, file_url, file_type, content, processing_status)
VALUES
  (
    '33333333-3333-4333-8333-333333333101',
    '11111111-1111-4111-8111-111111111101',
    NULL,
    'Dossier curatorial — Genèse de l''IA spéculative (Corpus fictif)',
    'Note de synthèse muséale décrivant la chronologie fictive des architectures de calcul optique et neuromorphique.',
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
    'Spécifications fictives du banc optique à 512 lentilles de quartz.',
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
    'Analyse prospective de la tenue mécanique des membranes en graphène.',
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
    'Texte spéculatif sur les principes d''architecture régénérative et de gouvernance des communs.',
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

-- ============================================================================
-- Jalons chronologiques 2006–2046 (Voyage Guidé)
-- 2006–2025 : Faits historiques documentés (is_speculative = false)
-- 2026–2046 : Scénarios spéculatifs & visions fictives (is_speculative = true)
-- ============================================================================
INSERT INTO public.timeline_milestones (
  period_code, year_start, year_end, title, subtitle, narrative,
  innovations, visual_url, is_speculative, exhibition_id, sort_order
)
VALUES
  (
    '2006-2010', 2006, 2010,
    'Les prémices d''un monde connecté',
    'Web 2.0, premiers smartphones & nuage naissant',
    'Entre 2006 et 2010, l''informatique quitte le bureau pour entrer dans la poche. L''essor du Web collaboratif, des premiers téléphones multitouch (2007) et des plateformes cloud pose les fondations d''une société interconnectée en temps réel.',
    '["Smartphones multitouch grand public", "Infrastructure Cloud élastique", "Plateformes sociales et vidéo en ligne"]'::jsonb,
    '/images/expo-digital.svg', false,
    '11111111-1111-4111-8111-111111111106', 1
  ),
  (
    '2011-2015', 2011, 2015,
    'La révolution mobile et sociale',
    'Haut débit 4G, mobilité universelle & retour des réseaux neuronaux',
    'Le smartphone devient l''interface principale du quotidien. Parallèlement, la disponibilité massive des données et la puissance de calcul GPU déclenchent en 2012 le renouveau de l''apprentissage profond (deep learning) dans la vision par ordinateur.',
    '["Réseaux mobiles 4G et économie des apps", "Percée du Deep Learning sur GPU (2012)", "Objet connecté et streaming mondial"]'::jsonb,
    '/images/artifact-cloud.svg', false,
    '11111111-1111-4111-8111-111111111106', 2
  ),
  (
    '2016-2020', 2016, 2020,
    'L''intelligence artificielle entre dans le quotidien',
    'Assistants vocaux, architecture Transformer & recommandations',
    'L''IA cesse d''être un sujet de laboratoire : elle traduit les langues, recommande nos contenus et bat les champions humains à des jeux stratégiques complexes. En 2017, l''architecture Transformer révolutionne le traitement du langage naturel.',
    '["Architecture Transformer (2017)", "Assistants vocaux et traduction neuronale", "Accélérateurs IA embarqués (Edge AI)"]'::jsonb,
    '/images/expo-ia.svg', false,
    '11111111-1111-4111-8111-111111111101', 3
  ),
  (
    '2021-2025', 2021, 2025,
    'L''IA générative et une nouvelle ère numérique',
    'Modèles de fondation multimodaux & calcul spatial',
    'Les modèles génératifs capables de produire texte, code, images et audio transforment les métiers de la création, de la recherche et de l''ingénierie. Les débats mondiaux s''intensifient autour de la fiabilité, de la souveraineté et de l''éthique de l''IA.',
    '["Grands modèles de langage (LLM) & RAG", "Génération multimodale (texte, image, vidéo)", "Premiers casques de calcul spatial"]'::jsonb,
    '/images/artifact-codex.svg', false,
    '11111111-1111-4111-8111-111111111101', 4
  ),
  (
    '2026-2030', 2026, 2030,
    'L''émergence d''une société intelligente',
    'Scénario spéculatif : co-pilotes scientifiques & calcul photonique',
    'Dans cette projection prospective, les systèmes d''intelligence artificielle deviennent des partenaires de laboratoire vérifiables, couplés à des mémoires optiques et neuromorphiques à très basse consommation énergétique.',
    '["Processeurs photoniques hybrides (projection)", "Agents scientifiques à sources tracées", "Jumeaux numériques urbains temps réel"]'::jsonb,
    '/images/artifact-synapse.svg', true,
    '11111111-1111-4111-8111-111111111101', 5
  ),
  (
    '2031-2035', 2031, 2035,
    'La métamorphose des interactions humain-machine',
    'Vision spéculative : interfaces holo-photoniques & haptique empathique',
    'Ce scénario imagine le dépassement progressif de l''écran plat : visières à champ lumineux direct, résonance ultrasonore sans contact et archives sensorielles qui redéfinissent l''apprentissage et la présence à distance.',
    '["Visières holo-photoniques légères (fiction)", "Interaction haptique par ultrasons", "Traduction culturelle contextuelle instantanée"]'::jsonb,
    '/images/expo-immersif.svg', true,
    '11111111-1111-4111-8111-111111111104', 6
  ),
  (
    '2036-2040', 2036, 2040,
    'Les nouvelles frontières de l''humanité',
    'Vision spéculative : propulsion photonique & cités régénératives',
    'Tandis que des voiles solaires en graphène ouvrent l''espace profond à des sondes autonomes, sur Terre des arcologies côtières et des biosphères symbiotiques expérimentent un urbanisme réparateur du climat.',
    '["Voiles solaires en graphène tissé (fiction)", "Arcologies marines bioluminescentes", "Gouvernance écologique polycentrique"]'::jsonb,
    '/images/expo-espace.svg', true,
    '11111111-1111-4111-8111-111111111102', 7
  ),
  (
    '2041-2046', 2041, 2046,
    'Imaginer le futur',
    'Horizon prospectif 2046 : mémoire bio-numérique & communs planétaires',
    'Quarante ans après l''émergence du monde connecté, cette vision de 2046 esquisse une civilisation où le savoir scientifique est archivé sur ADN synthétique et partagé à travers des observatoires citoyens ouverts.',
    '["Archivage génomique du patrimoine (fiction)", "Relais optiques interplanétaires", "Médiation universelle des savoirs"]'::jsonb,
    '/images/expo-tomorrow.svg', true,
    '11111111-1111-4111-8111-111111111107', 8
  )
ON CONFLICT (period_code) DO UPDATE SET
  year_start = EXCLUDED.year_start,
  year_end = EXCLUDED.year_end,
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  narrative = EXCLUDED.narrative,
  innovations = EXCLUDED.innovations,
  visual_url = EXCLUDED.visual_url,
  is_speculative = EXCLUDED.is_speculative,
  exhibition_id = EXCLUDED.exhibition_id,
  sort_order = EXCLUDED.sort_order;
