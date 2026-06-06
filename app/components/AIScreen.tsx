'use client'
import { useState, useRef, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { ArrowLeft, Send, Sparkles, RefreshCw } from 'lucide-react'

interface AIMessage {
  role: 'user' | 'assistant'
  content: string
}

function getAIResponse(question: string, userName: string, classe: string): string {
  const q = question.toLowerCase().trim().replace(/^[a-zàâéèêëîïôùûç]+\s*:\s*/i, "").trim()

  // Salutations
  if (/^(bonjour|bonsoir|salut|hello|bj|bjr|bsr|coucou|hi|hey)/.test(q))
    return `Bonjour ${userName} ! 😊 Je suis ton assistant EduConnect. Pose-moi n'importe quelle question scolaire — maths, SVT, physique, français, histoire-géo, ou demande-moi de résoudre un exercice !`

  if (/merci|thank/.test(q)) return `De rien ${userName} ! 😊 N'hésite pas si tu as d'autres questions !`
  if (/comment (tu vas|ça va|ca va)/.test(q)) return `Je vais très bien merci ! Prêt à t'aider. Quelle est ta question ? 😊`

  // ============ EQUATIONS / CALCULS ============
  // Résoudre équations du type ax+b=c
  const eqMatch = q.match(/(\d+)\s*[x×]\s*[+\-]?\s*(\d+)\s*=\s*(\d+)/) ||
                  q.match(/r[eé]soudre?\s+(\d+)\s*[x×]\s*[+\-]?\s*(\d+)\s*=\s*(\d+)/)
  if (eqMatch || /r[eé]soudre?|[eé]quation|calcul|calculer|trouver\s+x/.test(q)) {
    // Essayer de résoudre numériquement
    const numMatch = q.match(/(\d+\.?\d*)\s*[x×]\s*([+\-]?\s*\d+\.?\d*)\s*=\s*([+\-]?\s*\d+\.?\d*)/)
    if (numMatch) {
      const a = parseFloat(numMatch[1])
      const b = parseFloat(numMatch[2].replace(/\s/g,''))
      const c = parseFloat(numMatch[3].replace(/\s/g,''))
      const x = (c - b) / a
      return `📐 **Résolution de l'équation**\n\n${a}x + ${b} = ${c}\n\n**Étapes :**\n1. Isoler x : ${a}x = ${c} - ${b}\n2. ${a}x = ${c - b}\n3. x = ${c - b} / ${a}\n\n✅ **x = ${x.toFixed(2)}**\n\n💡 Méthode : on passe les nombres de l'autre côté en changeant le signe, puis on divise par le coefficient de x.`
    }
    return `📐 **Résolution d'équation — Méthode générale**\n\nPour résoudre ax + b = c :\n1. Isoler le terme en x : ax = c - b\n2. Diviser par a : x = (c - b) / a\n\n**Exemple :** 3x + 5 = 14\n→ 3x = 14 - 5 = 9\n→ x = 9/3 = **3**\n\n💡 Pose-moi ton équation complète et je la résous pour toi !`
  }

  // ============ MATHEMATIQUES ============
  if (/suite (arithm|géom|geom)|arithm[eé]tique|g[eé]om[eé]trique/.test(q))
    return `📐 **Suites numériques**\n\n**Suite arithmétique** (raison r)\n• uₙ = u₀ + n×r\n• Somme = n × (u₁ + uₙ)/2\n• Exemple : 2, 5, 8, 11... (r = 3)\n\n**Suite géométrique** (raison q)\n• uₙ = u₀ × qⁿ\n• Somme = u₁ × (1 - qⁿ)/(1 - q)\n• Exemple : 3, 6, 12, 24... (q = 2)\n\n💡 Différence constante → arithmétique. Quotient constant → géométrique.`

  if (/d[eé]riv[eé]|d[eé]river/.test(q))
    return `📐 **Dérivées — Formules essentielles**\n\n• xⁿ → n·xⁿ⁻¹\n• eˣ → eˣ\n• ln(x) → 1/x\n• sin(x) → cos(x)\n• cos(x) → -sin(x)\n• (uv)' → u'v + uv'\n• (u/v)' → (u'v - uv')/v²\n\n**Exemple :** f(x) = 3x² + 2x - 5 → f'(x) = 6x + 2\n\n💡 f'(x) = 0 donne les extrema !`

  if (/int[eé]gr/.test(q))
    return `📐 **Intégrales**\n\n• xⁿ → xⁿ⁺¹/(n+1) + C\n• 1/x → ln|x| + C\n• eˣ → eˣ + C\n• sin(x) → -cos(x) + C\n• cos(x) → sin(x) + C\n\n**Intégrale définie :** ∫ₐᵇ f(x)dx = F(b) - F(a)\n\n💡 L'intégrale = aire sous la courbe !`

  if (/probabilit|combinaison|d[eé]nombr/.test(q))
    return `📐 **Probabilités**\n\n• P(A ∪ B) = P(A) + P(B) - P(A ∩ B)\n• P(A ∩ B) = P(A) × P(B|A)\n• Indépendants : P(A ∩ B) = P(A) × P(B)\n• P(Ā) = 1 - P(A)\n\n**Dénombrement :**\n• Arrangements : Aₙᵖ = n!/(n-p)!\n• Combinaisons : Cₙᵖ = n!/[p!(n-p)!]`

  if (/factori|identit[eé] remar/.test(q))
    return `📐 **Identités remarquables**\n\n• (a+b)² = a² + 2ab + b²\n• (a-b)² = a² - 2ab + b²\n• (a+b)(a-b) = a² - b²\n\n**Factorisation :**\nx² - 9 = (x+3)(x-3)\n4x² - 25 = (2x+5)(2x-5)\n\n💡 a²-b² = (a+b)(a-b) est la plus utile au BAC !`

  if (/vecteur|produit scalaire/.test(q))
    return `📐 **Vecteurs**\n\nSi A(x₁,y₁) et B(x₂,y₂) :\n• AB⃗ = (x₂-x₁ ; y₂-y₁)\n• |AB| = √[(x₂-x₁)² + (y₂-y₁)²]\n\n**Produit scalaire :**\nu⃗·v⃗ = x_u×x_v + y_u×y_v = |u⃗||v⃗|cos(θ)\n\n💡 u⃗·v⃗ = 0 → vecteurs perpendiculaires !`

  if (/[eé]quation diff/.test(q))
    return `📐 **Équations différentielles du 2e ordre**\n\nForme : ay'' + by' + cy = 0\n\n1. Équation caractéristique : ar² + br + c = 0\n2. Discriminant Δ = b² - 4ac\n\n• Δ > 0 : y = Ae^(r₁x) + Be^(r₂x)\n• Δ = 0 : y = (A + Bx)e^(r₀x)\n• Δ < 0 : y = e^(αx)(A·cos(βx) + B·sin(βx))`

  if (/math[eé]|calcul|alg[eè]bre|g[eé]om[eé]trie|trigon|logarithme|fonction/.test(q))
    return `📐 **Mathématiques — Dis-moi ce que tu veux :**\n\n• Résoudre une équation (ex: "résoudre 3x+5=14")\n• Dérivées, intégrales\n• Suites arithmétiques/géométriques\n• Probabilités\n• Vecteurs, géométrie\n• Identités remarquables\n• Logarithmes, exponentielles\n\nPose ta question précise ! 😊`

  // ============ HISTOIRE-GEOGRAPHIE ============
  if (/histoire|g[eé]ographie|g[eé]o\b|guerre|colonisation|d[eé]colonisation|afrique|monde|continent|capitale|pays|r[eé]volution/.test(q))
    return `🌍 **Histoire-Géographie — Sujets disponibles :**\n\n**Histoire :**\n• Première Guerre Mondiale (1914-1918)\n• Deuxième Guerre Mondiale (1939-1945)\n• Décolonisation et indépendances africaines\n• Guerre Froide (USA vs URSS)\n• Révolutions (française, industrielle...)\n• Histoire de la Côte d'Ivoire\n\n**Géographie :**\n• Continents et pays\n• Mondialisation\n• Développement et sous-développement\n• Environnement et climat\n\n💡 Pose une question précise, ex: "Causes de la 1ère guerre mondiale" ou "Décolonisation en Afrique" !`

  if (/premi[eè]re guerre|1[eè]re guerre|ww1|14.18|1914/.test(q))
    return `🌍 **1ère Guerre Mondiale (1914-1918)**\n\n**Causes :**\n• Rivalités entre grandes puissances\n• Assassinat de François-Ferdinand (28 juin 1914)\n• Système d'alliances\n\n**Grandes phases :**\n• 1914 : guerre de mouvement\n• 1915-1917 : guerre des tranchées\n• 1918 : victoire des Alliés\n\n**Conséquences :**\n• 18 millions de morts\n• Traité de Versailles (1919)\n• Création de la SDN`

  if (/deuxi[eè]me guerre|2[eè]me guerre|ww2|39.45|1939|seconde guerre/.test(q))
    return `🌍 **2ème Guerre Mondiale (1939-1945)**\n\n**Causes :**\n• Montée du nazisme\n• Crise économique de 1929\n• Invasion de la Pologne\n\n**Tournants :**\n• Stalingrad (1942-43)\n• Débarquement en Normandie (1944)\n\n**Conséquences :**\n• 60 millions de morts\n• Holocauste (6 millions de Juifs)\n• Création de l'ONU (1945)\n• Début Guerre Froide`

  if (/c[oô]te.?d.?ivoire|houphou[eë]t|abidjan|yamoussoukro/.test(q))
    return `🌍 **Côte d'Ivoire**\n\n• Indépendance : **7 août 1960**\n• 1er président : **Félix Houphouët-Boigny**\n• Capitale économique : Abidjan\n• Capitale politique : Yamoussoukro\n• Langue officielle : Français\n• "Miracle ivoirien" : développement 1960-1980\n• Population : ~27 millions hab.\n• Monnaie : Franc CFA\n\n💡 La Côte d'Ivoire est un exemple de développement post-indépendance en Afrique !`

  if (/guerre froide|urss|otan|bloc/.test(q))
    return `🌍 **Guerre Froide (1947-1991)**\n\n**2 blocs :**\n• USA (capitalisme, OTAN)\n• URSS (communisme, Pacte de Varsovie)\n\n**Événements clés :**\n• Plan Marshall (1947)\n• Guerre de Corée (1950-53)\n• Crise de Cuba (1962)\n• Mur de Berlin (1961-1989)\n• Chute de l'URSS (1991)\n\n💡 Pas de guerre directe = "froide" !`

  // ============ SVT ============
  if (/mitose|m[eé]iose/.test(q))
    return `🧬 **Mitose vs Méiose**\n\n**MITOSE** (division ordinaire)\n• 2 cellules filles IDENTIQUES\n• Chromosomes CONSERVÉS (2n → 2n)\n• 4 phases : Prophase → Métaphase → Anaphase → Télophase\n\n**MÉIOSE** (gamètes)\n• 4 cellules filles avec MOITIÉ des chromosomes\n• Chromosomes RÉDUITS (2n → n)\n• 2 divisions : Méiose I + Méiose II\n\n💡 Mito = Même | Méio = Moitié`

  if (/adn|arn|g[eé]n[eé]tique|g[eè]ne|chromosome|r[eé]plication|transcription|traduction/.test(q))
    return `🧬 **Génétique moléculaire**\n\nADN → ARNm → Protéine\n\n**Réplication :** copie de l'ADN (avant division)\n**Transcription :** ADN → ARNm (dans le noyau)\n**Traduction :** ARNm → Protéine (sur les ribosomes)\n\n**Bases :** A-T et G-C (complémentarité)\n**Codon :** 3 bases = 1 acide aminé\n\n💡 Le sens est toujours ADN → ARN → Protéine !`

  if (/photosynthèse|photosynth/.test(q))
    return `🧬 **Photosynthèse**\n\n6CO₂ + 6H₂O + lumière → C₆H₁₂O₆ + 6O₂\n\n**Phase claire** (thylakoïdes) : lumière → ATP + NADPH + O₂\n**Cycle de Calvin** (stroma) : fixe CO₂ → glucose\n\n**Lieu :** chloroplastes (grâce à la chlorophylle)\n\n💡 La plante prend CO₂ et rejette O₂ — l'inverse de nous !`

  if (/immunit[eé]|anticorps|antig[eè]ne|lymphocyte|vaccin/.test(q))
    return `🧬 **Système immunitaire**\n\n**Immunité innée** (rapide) : phagocytose, inflammation\n\n**Immunité adaptative** (spécifique) :\n• Lymphocytes B → anticorps\n• Lymphocytes T → détruisent cellules infectées\n\n**Mémoire immunitaire** → base des vaccins !\n\n💡 Vaccin = antigène inoffensif pour créer la mémoire immunitaire`

  if (/respiration|glycolyse|mitochondrie/.test(q))
    return `🧬 **Respiration cellulaire**\n\nC₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP\n\n**3 étapes :**\n1. Glycolyse (cytoplasme) : 2 ATP\n2. Cycle de Krebs (mitochondrie)\n3. Chaîne respiratoire : 34 ATP\n\n**Total : 36-38 ATP par glucose**\n\n💡 Sans O₂ → fermentation (lactique ou alcoolique) !`

  if (/svt|biologie|[eé]cosyst[eè]me|[eé]volution|darwin|cellule/.test(q))
    return `🧬 **SVT — Je peux t'aider sur :**\n\n• Mitose et méiose\n• ADN, gènes, génétique\n• Photosynthèse\n• Respiration cellulaire\n• Système immunitaire\n• Évolution et Darwin\n• Écosystèmes\n\nPose ta question précise ! 😊`

  // ============ PHYSIQUE-CHIMIE ============
  if (/ohm|r[eé]sistance|tension|intensit[eé]|circuit|[eé]lectricit[eé]|volt|amp[eè]re/.test(q))
    return `⚗️ **Loi d'Ohm**\n\nU = R × I\n• U = tension (Volts V)\n• R = résistance (Ohms Ω)\n• I = intensité (Ampères A)\n\n**En série :** R_total = R₁ + R₂\n**En parallèle :** 1/R = 1/R₁ + 1/R₂\n\n**Puissance :** P = U × I (Watts)\n\n💡 URI — U = R × I`

  if (/newton|force|mouvement|acc[eé]l[eé]r|vitesse|m[eé]canique/.test(q))
    return `⚗️ **Lois de Newton**\n\n**1ère loi :** Si ΣF = 0 → mouvement uniforme\n**2ème loi :** ΣF⃗ = m × a⃗ (F en N, m en kg, a en m/s²)\n**3ème loi :** Action = -Réaction\n\n**Cinématique :**\n• v = d/t\n• v = v₀ + at\n• d = v₀t + ½at²`

  if (/onde|son|lumi[eè]re|r[eé]fraction|r[eé]flexion|optique/.test(q))
    return `⚗️ **Optique**\n\n**Lumière :** c = 3×10⁸ m/s | v = λ × f\n**Réflexion :** angle incident = angle réfléchi\n**Réfraction (Snell) :** n₁·sin(i₁) = n₂·sin(i₂)\n\n**Son :**\n• Vitesse dans l'air ≈ 340 m/s\n• Ne se propage pas dans le vide\n• Ultrasons : f > 20 kHz`

  if (/chimie|mol[eé]cule|atome|r[eé]action|ph|acide|base|oxyd/.test(q))
    return `⚗️ **Chimie**\n\n**pH :** < 7 acide | = 7 neutre | > 7 basique\n**Acide + Base → Sel + Eau**\nEx: HCl + NaOH → NaCl + H₂O\n\n**Oxydoréduction :**\n• Oxydation = perte d'électrons\n• Réduction = gain d'électrons\n• OIL RIG : Oxidation Is Loss, Reduction Is Gain`

  if (/physique|[eé]nergie|thermodynamique|pression|gaz|chaleur/.test(q))
    return `⚗️ **Physique — Sujets disponibles :**\n\n• Mécanique (Newton, forces)\n• Électricité (Ohm, circuits)\n• Optique (lumière, réfraction)\n• Thermodynamique\n• Ondes et son\n• Chimie (acides, bases)\n\nPose ta question précise ! 😊`

  // ============ FRANCAIS ============
  if (/dissertation/.test(q))
    return `📚 **Dissertation**\n\n**Introduction :** Accroche → Sujet → Problématique → Plan\n\n**Développement (3 parties) :**\n• I. Thèse (arguments + exemples)\n• II. Antithèse\n• III. Synthèse\n\n**Conclusion :** Bilan → Réponse → Ouverture\n\n💡 1 idée = 1 paragraphe. Utilise : certes, toutefois, en effet, par conséquent...`

  if (/commentaire (compos[eé]|de texte)|analyse.*texte/.test(q))
    return `📚 **Commentaire composé**\n\n**Introduction :** Auteur + œuvre + situation + problématique + axes\n\n**2-3 axes :** citation → analyse → interprétation\n\n**Conclusion :** bilan + ouverture\n\n💡 Commentaire = analyser UN texte précis. Dissertation = argumenter sur un thème général.`

  if (/figure.*style|m[eé]taphore|comparaison|all[eé]gorie|anaphore|hyperbole/.test(q))
    return `📚 **Figures de style**\n\n• **Comparaison** : "fort COMME un lion"\n• **Métaphore** : "c'est un lion" (sans outil)\n• **Personnification** : "le vent gémissait"\n• **Allitération** : répétition de consonnes\n• **Anaphore** : répétition en début de phrase\n• **Hyperbole** : exagération\n• **Antithèse** : opposition de 2 idées`

  if (/fran[cç]ais|litt[eé]rature|grammaire|r[eé]daction|roman|po[eé]sie|th[eé][aâ]tre|conjugaison/.test(q))
    return `📚 **Français — Sujets disponibles :**\n\n• Dissertation (plan, argumentation)\n• Commentaire composé\n• Figures de style\n• Grammaire et conjugaison\n• Analyse de textes\n• Résumés d'œuvres\n\nPose ta question précise ! 😊`

  // ============ BAC / METHODE ============
  if (/bac|bacalaureat|examen|r[eé]vision|programme|coefficient/.test(q))
    return `🎓 **Conseils BAC Côte d'Ivoire**\n\n**Séries :** D (Maths+SVT), A (Français+Philo), C (Maths+Physique)\n\n**Méthode de révision :**\n1. 📅 Planifie : 2-3 matières/jour\n2. 📝 Fais des fiches résumées\n3. 🔄 Refais les exercices passés\n4. 👥 Révise en groupe\n5. 😴 Dors 8h minimum !\n\n💡 La régularité > révisions de dernière minute !`

  if (/comment (apprendre|m[eé]moriser|r[eé]viser|travailler|[eé]tudier)/.test(q))
    return `🎓 **Méthodes d'apprentissage**\n\n• **Répétition espacée** : J+1, J+3, J+7, J+21\n• **Enseigner** : si tu peux expliquer, tu as compris !\n• **Fiches** : 1 chapitre = 1 page max\n• **Exercices** : pratique active > relire le cours\n• **Pomodoro** : 25min travail + 5min pause\n• **Sommeil** : la mémoire se consolide la nuit !`

  // ============ REPONSE INTELLIGENTE PAR DEFAUT ============
  // Détecter la matière dans la question même sans mot-clé exact
  if (/x|y|z|[eé]quation|\d+[x×]|\+.*=|calcule|nombre|somme|produit/.test(q))
    return `📐 **Mathématiques**\n\nJe vois que tu as une question de maths. Peux-tu reformuler plus clairement ?\n\nExemples de questions que je comprends :\n• "Résoudre 3x + 5 = 14"\n• "Explique les dérivées"\n• "C'est quoi une suite arithmétique ?"\n\nPose ta question et je t'aide ! 😊`

  if (/guerre|roi|empire|si[eè]cle|r[eé]volution|pr[eé]sident|ind[eé]pendance|colonisation|pays|capital|continent|carte/.test(q))
    return `🌍 **Histoire-Géographie**\n\nTu as une question d'histoire ou de géo ! Voici ce que je connais bien :\n\n• **Guerres** : 1ère et 2ème guerre mondiale\n• **Afrique** : décolonisation, Côte d'Ivoire\n• **Guerre Froide** : USA vs URSS\n• **Géographie** : pays, capitales, continents\n• **Mondialisation**\n\nReformule ta question précisément ! 😊`

  return `🤔 ${userName}, je n'ai pas bien compris ta question.\n\nJe peux t'aider sur :\n📐 **Maths** — équations, dérivées, probabilités...\n🧬 **SVT** — mitose, ADN, photosynthèse...\n⚗️ **Physique-Chimie** — Ohm, Newton, optique...\n📚 **Français** — dissertation, commentaire...\n🌍 **Histoire-Géo** — guerres, Afrique, mondialisation...\n🎓 **BAC** — révisions, méthodes...\n\nEssaie de préciser la matière et la question ! 😊`
}

export default function AIScreen() {
  const { currentUser, setScreen } = useStore()
  const [messages, setMessages] = useState<AIMessage[]>([
    { role: 'assistant', content: `Bonjour ${currentUser?.name || ''} ! 👋 Je suis ton assistant EduConnect.\n\nPose-moi n'importe quelle question scolaire :\n• Résoudre un exercice de maths\n• Expliquer un cours de SVT\n• Aide pour une dissertation\n• Questions d'histoire-géo\n• Conseils pour le BAC\n\nJe suis là pour t'aider ! 😊` }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const quickQuestions = [
    "Résoudre 5x + 3 = 18",
    "Mitose vs méiose",
    "Causes de la 2ème guerre mondiale",
    "Comment structurer une dissertation ?",
    "Conseils pour réviser le BAC",
  ]

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: AIMessage = { role: 'user', content: text }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 500))
    const reply = getAIResponse(text, currentUser?.name || 'élève', currentUser?.classe || 'Terminale')
    setMessages(prev => [...prev, { role: 'assistant', content: reply }])
    setLoading(false)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 text-white"
        style={{ background: 'linear-gradient(135deg, #1a3a5c, #1a7a6e)' }}>
        <button onClick={() => setScreen('home')} className="w-8 h-8 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.15)' }}>
          <ArrowLeft size={18} color="white" />
        </button>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.15)' }}>
          <Sparkles size={18} color="white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-medium text-sm">Assistant IA EduConnect</div>
          <div className="text-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>Maths · SVT · Physique · Français · Histoire</div>
        </div>
        <button onClick={() => setMessages([{ role: 'assistant', content: `Nouvelle conversation ! Pose ta question ${currentUser?.name} 😊` }])}>
          <RefreshCw size={18} color="rgba(255,255,255,0.8)" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-hide p-3 flex flex-col gap-3" style={{ background: '#f0f4f8' }}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2 items-end ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ background: 'linear-gradient(135deg, #1a3a5c, #1a7a6e)' }}>✨</div>
            )}
            <div className="max-w-[82%] px-3 py-2 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap"
              style={{
                background: msg.role === 'user' ? '#1a3a5c' : 'white',
                color: msg.role === 'user' ? 'white' : '#111827',
                borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                borderBottomLeftRadius: msg.role === 'user' ? '16px' : '4px',
                fontSize: '13px',
              }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-2 items-end">
            <div className="w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #1a3a5c, #1a7a6e)' }}>✨</div>
            <div className="px-4 py-3 rounded-2xl bg-white" style={{ borderBottomLeftRadius: '4px' }}>
              <div className="flex gap-1">
                {[0,1,2].map(i => <div key={i} className="w-2 h-2 rounded-full"
                  style={{ background: '#9ca3af', animation: `bounce 1.2s ${i*0.2}s infinite` }} />)}
              </div>
            </div>
          </div>
        )}

        {messages.length === 1 && (
          <div className="flex flex-col gap-2 mt-1">
            <p className="text-xs text-center" style={{ color: '#9ca3af' }}>Questions rapides :</p>
            {quickQuestions.map(q => (
              <button key={q} onClick={() => sendMessage(q)}
                className="text-left px-3 py-2 rounded-xl text-sm bg-white"
                style={{ border: '1px solid #e5e7eb', color: '#374151' }}>
                💡 {q}
              </button>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="flex items-center gap-2 px-3 py-2 bg-white border-t" style={{ borderColor: '#e5e7eb' }}>
        <input type="text" value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
          placeholder="Pose ta question ici..."
          className="flex-1 px-4 py-2 rounded-full text-sm outline-none"
          style={{ background: '#f3f4f6', border: 'none', fontSize: '14px' }} />
        <button onClick={() => sendMessage(input)} disabled={loading || !input.trim()}
          className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: loading || !input.trim() ? '#e5e7eb' : 'linear-gradient(135deg, #1a3a5c, #1a7a6e)' }}>
          <Send size={16} color={loading || !input.trim() ? '#9ca3af' : 'white'} />
        </button>
      </div>
      <style>{`@keyframes bounce{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-6px)}}`}</style>
    </div>
  )
}
