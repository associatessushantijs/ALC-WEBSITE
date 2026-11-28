/**
 * ALC — Database & Persistence Engine
 * Supports local file storage (server/data/db.json) with ACID atomic writes
 * and fallback to in-memory/temp storage for serverless environments.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const os = require('os');
const TMP_DB_FILE = path.join(os.tmpdir(), 'alc_db.json');

// Helper to hash password with salt
function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, originalHash] = storedHash.split(':');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === originalHash;
}

// Initial Seed Data
function getInitialSeed() {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: 'usr_superadmin',
        name: 'Chief Admin',
        email: 'admin@alc.org.in',
        password_hash: hashPassword('Admin@ALC2026!'),
        role: 'super_admin',
        status: 'active',
        last_login: now,
        created_at: now,
        updated_at: now
      },
      {
        id: 'usr_editor',
        name: 'Editorial Lead',
        email: 'editor@alc.org.in',
        password_hash: hashPassword('Editor@ALC2026!'),
        role: 'editor',
        status: 'active',
        last_login: null,
        created_at: now,
        updated_at: now
      },
      {
        id: 'usr_viewer',
        name: 'Guest Reviewer',
        email: 'viewer@alc.org.in',
        password_hash: hashPassword('Viewer@ALC2026!'),
        role: 'viewer',
        status: 'active',
        last_login: null,
        created_at: now,
        updated_at: now
      }
    ],

    content_items: [
      {
        id: 'cnt_hero',
        section: 'hero',
        title: 'Advancing Justice. Empowering Communities.',
        subtitle: 'A nationwide collective of Ambedkarite lawyers, judicial scholars, and law students transforming individual excellence into collective strength for social justice, pro bono representation, and institutional diversity.',
        meta: {
          eyebrow: 'Constitutional Morality • Collective Strength',
          cta_primary: { label: 'Seek Legal Aid', url: 'seek-legal-aid.html', type: 'danger' },
          cta_secondary: { label: 'Join the Collective', url: 'join-alc.html', type: 'primary' },
          portrait_name: 'Dr. Bhimrao Ramji Ambedkar',
          portrait_quote: 'Educate, Agitate, Organise — Have faith in yourself and never lose hope.'
        },
        status: 'published',
        order_index: 1,
        updated_by: 'admin@alc.org.in',
        updated_at: now
      },
      {
        id: 'cnt_announcement',
        section: 'announcement',
        title: 'Call for Pro Bono Advocates: National Legal Dispatch Network',
        subtitle: 'Advocates across District Courts and High Courts are invited to join ALC’s legal aid panel.',
        content: 'ALC is actively mobilizing a verified panel of pro bono counsel to represent victims of caste discrimination, atrocities, and wrongful prosecution.',
        meta: { active: true, badge: 'Active Notice' },
        status: 'published',
        order_index: 2,
        updated_by: 'admin@alc.org.in',
        updated_at: now
      }
    ],

    opportunities: [
      {
        id: 'opp_1',
        title: 'Supreme Court Law Clerk-cum-Research Associate',
        organisation: 'Supreme Court of India',
        category: 'clerkship',
        type: 'government',
        source: 'Supreme Court Registry Gazette',
        eligibility: 'Law graduates from recognized universities; strong research & constitutional drafting skills.',
        deadline: '2026-12-31',
        apply_url: 'https://main.sci.gov.in/',
        description: 'Prestigious judicial clerkship assisting Hon’ble Judges of the Supreme Court of India with bench memos, case citations, and constitutional research.',
        status: 'published',
        featured: true,
        created_at: now
      },
      {
        id: 'opp_2',
        title: 'BCI Trust Higher Legal Education Fellowship',
        organisation: 'Bar Council of India Trust',
        category: 'scholarship',
        type: 'academic',
        source: 'Bar Council of India Trust Official Bulletin',
        eligibility: 'First-generation Dalit, Adivasi & OBC law graduates pursuing LL.M. / doctoral studies.',
        deadline: '2027-01-15',
        apply_url: 'https://bcitrust.org/',
        description: 'Merit-cum-means financial scholarship supporting meritorious candidates from historically underrepresented backgrounds in higher legal research.',
        status: 'published',
        featured: true,
        created_at: now
      },
      {
        id: 'opp_3',
        title: 'Public Interest Litigation Fellowship',
        organisation: 'Constitutional Rights Research Centre',
        category: 'fellowship',
        type: 'ngo',
        source: 'CRRC Call for Advocates 2026',
        eligibility: 'Advocates with 1-4 years bar experience in civil liberties & appellate litigation.',
        deadline: '2026-12-20',
        apply_url: 'https://alc.org.in/career.html',
        description: 'Stipended 1-year litigation fellowship focused on drafting Article 32 & 226 petitions addressing systemic caste discrimination and custodial rights.',
        status: 'published',
        featured: false,
        created_at: now
      }
    ],

    events: [
      {
        id: 'evt_1',
        title: 'Navigating Chamber Placements in High Courts & Tribunals',
        date: '2026-12-14',
        time: '18:00 - 20:00 IST',
        category: 'workshop',
        location: 'Online (National Broadcast)',
        description: 'Practical briefing for first-generation advocates on navigating chamber culture, court appearances, drafting rejoinders, and building sustainable independent practice.',
        registration_url: 'https://alc.org.in/events.html',
        status: 'upcoming',
        created_at: now
      },
      {
        id: 'evt_2',
        title: 'Republic Day Roundtable: Constitutional Morality & Judicial Diversity',
        date: '2027-01-26',
        time: '11:00 - 14:00 IST',
        category: 'seminar',
        location: 'Hybrid: Delhi NCR Chapter & Zoom',
        description: 'Keynote address by retired judges and senior advocates examining the legacy of Dr. Ambedkar in shaping fundamental rights jurisprudence and inclusive collegium benchmarks.',
        registration_url: 'https://alc.org.in/events.html',
        status: 'upcoming',
        created_at: now
      }
    ],

    resources: [
      {
        id: 'res_1',
        title: 'RTI Application Model: SC/ST/OBC Representation Data in High Courts',
        type: 'rti-template',
        source: 'ALC Constitutional Documentation Desk',
        description: 'A verified, statutory RTI template drafted under Section 6(1) of the RTI Act, 2005 to seek disaggregated roster data and judicial appointment statistics.',
        language: 'en',
        download_url: 'assets/resources/rti-representation-template.docx',
        status: 'published',
        created_at: now
      },
      {
        id: 'res_2',
        title: 'Procedural Handbook: Filing Complaints Under the SC/ST (POA) Act',
        type: 'guide',
        source: 'ALC Criminal Justice Working Group',
        description: 'Step-by-step procedural manual on FIR registration, Section 18A statutory safeguards, mandatory charge-sheeting timelines, and victim relief compensation.',
        language: 'en',
        download_url: 'assets/resources/sc-st-act-handbook.pdf',
        status: 'published',
        created_at: now
      }
    ],

    chapters: [
      { id: 'ch_delhi', name: 'Delhi NCR Chapter', type: 'state', region: 'North', status: 'forming', contact_info: 'delhi@alc.org.in', created_at: now },
      { id: 'ch_maha', name: 'Maharashtra Chapter', type: 'state', region: 'West', status: 'forming', contact_info: 'mumbai@alc.org.in', created_at: now },
      { id: 'ch_tn', name: 'Tamil Nadu Chapter', type: 'state', region: 'South', status: 'forming', contact_info: 'chennai@alc.org.in', created_at: now },
      { id: 'ch_kar', name: 'Karnataka Chapter', type: 'state', region: 'South', status: 'forming', contact_info: 'bengaluru@alc.org.in', created_at: now },
      { id: 'ch_campus_nlu', name: 'National Law Universities Forum', type: 'campus', region: 'National', status: 'forming', contact_info: 'campus@alc.org.in', created_at: now }
    ],

    messages: [
      {
        id: 'msg_1',
        form_type: 'contact',
        name: 'Rajesh Sonawane',
        email: 'rajesh.sonawane@example.com',
        phone: '+91 98200 12345',
        subject: 'Membership Interest — Junior Advocate (Bombay HC)',
        message: 'I am a first-generation litigator practicing at the Bombay High Court. I would like to join the Maharashtra chapter and assist in pro bono defense cases.',
        status: 'new',
        internal_notes: 'Promising advocate. Forward to Maharashtra chapter coordinator.',
        is_read: false,
        created_at: now
      },
      {
        id: 'msg_2',
        form_type: 'legal_aid',
        name: 'Savitri Bai',
        email: 'grassroots.advocacy@example.org',
        phone: '+91 94140 54321',
        subject: 'Urgent: Wrongful charge-sheet in land demarcation dispute',
        message: 'Assisting a rural Dalit collective facing retaliatory FIR after asserting land tenancy rights. Seeking advice from pro bono counsel.',
        status: 'in_progress',
        internal_notes: 'Reviewed preliminary facts. Sent DLSA referral guidance and connected with regional pro bono panel.',
        is_read: true,
        created_at: now
      }
    ],

    media: [
      {
        id: 'med_1',
        filename: 'ambedkar.jpg',
        url: 'assets/img/ambedkar.jpg',
        mime_type: 'image/jpeg',
        size_bytes: 446351,
        alt_text: 'Portrait of Dr. B. R. Ambedkar, Chief Architect of the Constitution of India',
        uploaded_by: 'system',
        created_at: now
      }
    ],

    navigation: [
      { id: 'nav_about', area: 'header', label: 'About ALC', url: 'about.html', order_index: 1, is_visible: true },
      { id: 'nav_justice', area: 'header', label: 'Access to Justice', url: 'access-to-justice.html', order_index: 2, is_visible: true },
      { id: 'nav_career', area: 'header', label: 'Career & Opportunities', url: 'career.html', order_index: 3, is_visible: true },
      { id: 'nav_events', area: 'header', label: 'Events', url: 'events.html', order_index: 4, is_visible: true },
      { id: 'nav_network', area: 'header', label: 'Network & Chapters', url: 'network.html', order_index: 5, is_visible: true },
      { id: 'nav_audit', area: 'header', label: 'Representation Audit', url: 'representation-audit.html', order_index: 6, is_visible: true }
    ],

    settings: {
      site_name: 'Ambedkarite Lawyers Collective (ALC)',
      tagline: 'Access to Justice • Professional Advancement • Institutional Representation',
      contact_email: 'contact@alc.org.in',
      contact_phone: '+91 11 2338 0000',
      office_address: 'New Delhi, India',
      social_links: {
        twitter: 'https://twitter.com/alc_india',
        linkedin: 'https://linkedin.com/company/ambedkarite-lawyers-collective',
        instagram: 'https://instagram.com/alc_india',
        substack: 'https://ambedkaritelawyers.substack.com'
      },
      seo: {
        meta_title_template: '%s | Ambedkarite Lawyers Collective',
        meta_description: 'A national professional collective of Ambedkarite lawyers, law students, and researchers committed to constitutional morality, legal aid, and diversity.',
        og_image: 'assets/img/ambedkar.jpg',
        analytics_id: ''
      },
      maintenance_mode: false,
      maintenance_message: 'The ALC website is currently undergoing scheduled platform updates. Please contact contact@alc.org.in for urgent legal assistance.'
    },

    audit_logs: [
      {
        id: 'log_init',
        user_email: 'system',
        action: 'SYSTEM_INIT',
        entity_type: 'platform',
        entity_id: 'alc-core',
        details: 'Initial database seeded and security policies activated.',
        created_at: now
      }
    ],

    community_members: [
      {
        id: 'cmem_priyadarshi',
        name: 'Adv. Priyadarshi Kumar',
        handle: 'priyadarshi_law',
        email: 'priyadarshi@alc.org.in',
        password_hash: hashPassword('Community@2026!'),
        role: 'official',
        is_verified: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
        banner: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&h=400&q=80',
        bio: 'Advocate-on-Record practicing at the Supreme Court of India. Standing counsel for constitutional liberties and affirmative action jurisprudence.',
        location: 'Supreme Court / New Delhi',
        followers: ['cmem_ananya', 'cmem_rohit', 'cmem_meena'],
        following: ['cmem_ananya'],
        joined_groups: ['cgrp_sc_practice', 'cgrp_firstgen', 'cgrp_rights_watch'],
        status: 'active',
        created_at: now
      },
      {
        id: 'cmem_ananya',
        name: 'Dr. Ananya Gautam',
        handle: 'ananya_gautam',
        email: 'ananya@alc.org.in',
        password_hash: hashPassword('Community@2026!'),
        role: 'moderator',
        is_verified: true,
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80',
        banner: 'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?auto=format&fit=crop&w=1200&h=400&q=80',
        bio: 'Constitutional Law Researcher & Visiting Faculty. Working on judicial diversity indexes and legal empowerment in rural courts.',
        location: 'Bengaluru, Karnataka',
        followers: ['cmem_priyadarshi', 'cmem_rohit'],
        following: ['cmem_priyadarshi', 'cmem_meena'],
        joined_groups: ['cgrp_firstgen', 'cgrp_rights_watch'],
        status: 'active',
        created_at: now
      },
      {
        id: 'cmem_rohit',
        name: 'Rohit Meshram',
        handle: 'rohit_meshram',
        email: 'rohit@alc.org.in',
        password_hash: hashPassword('Community@2026!'),
        role: 'member',
        is_verified: false,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
        banner: 'https://images.unsplash.com/photo-1479142506502-19b3a3b7ff33?auto=format&fit=crop&w=1200&h=400&q=80',
        bio: 'First-generation litigator at Bombay High Court. Focus on labor tribunals, anti-caste discrimination litigation, and consumer protection.',
        location: 'Mumbai, Maharashtra',
        followers: ['cmem_ananya'],
        following: ['cmem_priyadarshi', 'cmem_ananya'],
        joined_groups: ['cgrp_firstgen'],
        status: 'active',
        created_at: now
      },
      {
        id: 'cmem_meena',
        name: 'Meena Chandran',
        handle: 'meena_legal',
        email: 'meena@alc.org.in',
        password_hash: hashPassword('Community@2026!'),
        role: 'member',
        is_verified: false,
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80',
        banner: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=1200&h=400&q=80',
        bio: 'Final year law scholar at NLSIU Bengaluru. Organizing pro bono legal literacy workshops in peri-urban communities.',
        location: 'Bengaluru, Karnataka',
        followers: ['cmem_priyadarshi'],
        following: ['cmem_priyadarshi', 'cmem_ananya'],
        joined_groups: ['cgrp_rights_watch'],
        status: 'active',
        created_at: now
      }
    ],

    community_groups: [
      {
        id: 'cgrp_sc_practice',
        name: 'Supreme Court Practice Forum',
        slug: 'supreme-court-practice',
        description: 'Discussions, SLP drafting guidance, and case strategy for advocates appearing before the Supreme Court of India.',
        icon: '⚖️',
        cover_image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
        members: ['cmem_priyadarshi'],
        member_count: 142,
        is_official: true,
        created_at: now
      },
      {
        id: 'cgrp_firstgen',
        name: 'First-Generation Litigators Network',
        slug: 'first-gen-litigators',
        description: 'Mutual support, chamber survival tips, fee management, and mentorship for advocates without generational court capital.',
        icon: '🏛️',
        cover_image: 'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?auto=format&fit=crop&w=800&q=80',
        members: ['cmem_priyadarshi', 'cmem_ananya', 'cmem_rohit'],
        member_count: 388,
        is_official: true,
        created_at: now
      },
      {
        id: 'cgrp_rights_watch',
        name: 'Constitutional Rights Watch',
        slug: 'constitutional-rights-watch',
        description: 'Tracking statutory compliance under the SC/ST (Prevention of Atrocities) Act, custodial justice, and bail jurisprudence.',
        icon: '🛡️',
        cover_image: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=800&q=80',
        members: ['cmem_priyadarshi', 'cmem_ananya', 'cmem_meena'],
        member_count: 215,
        is_official: true,
        created_at: now
      }
    ],

    community_posts: [
      {
        id: 'post_1',
        author_id: 'cmem_priyadarshi',
        author_name: 'Adv. Priyadarshi Kumar',
        author_handle: 'priyadarshi_law',
        author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
        author_role: 'official',
        author_verified: true,
        content: '🚨 #Announcement: The ALC National Legal Dispatch Network is now operational. Any advocate seeking pro bono co-counsel support for SC/ST PoA Act bail matters across District Courts can now request assistance directly through our verified docket system.\n\nRead our standardized procedural handbook here: https://alc.org.in/access-to-justice.html #ConstitutionalMorality #LegalAid #AmbedkariteLawyers',
        group_id: 'cgrp_rights_watch',
        group_name: 'Constitutional Rights Watch',
        images: [],
        link_preview: {
          url: 'https://alc.org.in/access-to-justice.html',
          title: 'ALC Access to Justice & Legal Aid Portal',
          description: 'Pan-India pro bono legal aid dispatch network and statutory compliance safeguards.',
          image: 'assets/img/ambedkar.jpg',
          domain: 'alc.org.in'
        },
        likes: ['cmem_ananya', 'cmem_rohit', 'cmem_meena'],
        reply_count: 2,
        repost_count: 14,
        bookmarks: ['cmem_rohit'],
        is_pinned: true,
        status: 'active',
        created_at: now
      },
      {
        id: 'post_2',
        author_id: 'cmem_ananya',
        author_name: 'Dr. Ananya Gautam',
        author_handle: 'ananya_gautam',
        author_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80',
        author_role: 'moderator',
        author_verified: true,
        content: "Reflecting on our empirical findings from the 2026 High Court Diversity Benchmark: In our audit of 25 High Courts, less than 4.2% of sanctioned judicial positions have historically been occupied by first-generation lawyers from marginalized backgrounds.\n\nInstitutional change requires more than symbolic tokenism. We need three structural interventions:\n1. Transparent selection criteria for Senior Advocate designations under the Indira Jaising guidelines.\n2. Equal chamber stipends for law clerks and junior litigators across high-volume registries.\n3. Mandatory pro bono credits that directly count toward judicial elevation evaluations.\n\nDr. Ambedkar warned us in the Constituent Assembly that political democracy cannot survive without social democracy. When our courtrooms do not reflect the social fabric of India, public trust in the rule of law inevitably erodes. Let's discuss this during our upcoming Republic Day Roundtable!\n\n#JudicialDiversity #HighCourtAudit #LegalReform #RepresentationMatters",
        group_id: 'cgrp_firstgen',
        group_name: 'First-Generation Litigators Network',
        images: [
          'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?auto=format&fit=crop&w=800&q=80'
        ],
        link_preview: null,
        likes: ['cmem_priyadarshi', 'cmem_rohit', 'cmem_meena'],
        reply_count: 3,
        repost_count: 28,
        bookmarks: ['cmem_priyadarshi'],
        is_pinned: false,
        status: 'active',
        created_at: now
      },
      {
        id: 'post_3',
        author_id: 'cmem_rohit',
        author_name: 'Rohit Meshram',
        author_handle: 'rohit_meshram',
        author_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
        author_role: 'member',
        author_verified: false,
        content: 'Quick tip for young advocates filing writ petitions under Article 226 before the High Court: Always prepare a separate 1-page chronology of dates and synopsis highlighting statutory violations in bold. Judges in motion hearing have barely 90 seconds to grasp the prima facie balance of convenience. What is your go-to drafting checklist? #LawPractice #HighCourt #DraftingTips',
        group_id: 'cgrp_firstgen',
        group_name: 'First-Generation Litigators Network',
        images: [],
        link_preview: null,
        likes: ['cmem_priyadarshi', 'cmem_ananya'],
        reply_count: 2,
        repost_count: 6,
        bookmarks: [],
        is_pinned: false,
        status: 'active',
        created_at: now
      },
      {
        id: 'post_4',
        author_id: 'cmem_meena',
        author_name: 'Meena Chandran',
        author_handle: 'meena_legal',
        author_avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&h=200&q=80',
        author_role: 'member',
        author_verified: false,
        content: 'Are there research fellowships currently accepting applications for first-gen law graduates focused on labor rights and agrarian land disputes? Looking for opportunities starting January 2027. Any leads appreciated! @priyadarshi_law @ananya_gautam #LegalFellowships #CareerInLaw',
        group_id: null,
        group_name: null,
        images: [],
        link_preview: null,
        likes: ['cmem_ananya'],
        reply_count: 1,
        repost_count: 2,
        bookmarks: [],
        is_pinned: false,
        status: 'active',
        created_at: now
      }
    ],

    community_comments: [
      {
        id: 'cmt_1',
        post_id: 'post_1',
        parent_comment_id: null,
        author_id: 'cmem_ananya',
        author_name: 'Dr. Ananya Gautam',
        author_handle: 'ananya_gautam',
        author_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80',
        author_verified: true,
        content: 'This dispatch desk will be a lifeline for district practitioners where local bar pressure often creates severe hurdles in filing bail applications.',
        likes: ['cmem_priyadarshi', 'cmem_rohit'],
        created_at: now
      },
      {
        id: 'cmt_1_nested',
        post_id: 'post_1',
        parent_comment_id: 'cmt_1',
        author_id: 'cmem_priyadarshi',
        author_name: 'Adv. Priyadarshi Kumar',
        author_handle: 'priyadarshi_law',
        author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
        author_verified: true,
        content: "Completely agreed. We've set up an emergency dispatch docket so verified panel advocates can step in on 24 hours notice.",
        likes: ['cmem_ananya'],
        created_at: now
      },
      {
        id: 'cmt_2',
        post_id: 'post_3',
        parent_comment_id: null,
        author_id: 'cmem_priyadarshi',
        author_name: 'Adv. Priyadarshi Kumar',
        author_handle: 'priyadarshi_law',
        author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
        author_verified: true,
        content: 'Spot on @rohit_meshram! Also, always cite the exact paragraphs of the impugned order rather than general narratives. Clarity is persuasive power in high courts.',
        likes: ['cmem_rohit'],
        created_at: now
      }
    ],

    community_reels: [
      {
        id: 'reel_1',
        title: "Dr. Ambedkar's Vision on Constitutional Morality",
        caption: 'Why procedural fairness in trial courts is the bedrock of democracy. Clip from the ALC National Colloquium. #AmbedkariteLawyers #Reels',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
        thumbnail_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=400&h=700&q=80',
        author_name: 'ALC Media Desk',
        author_handle: 'alc_official',
        author_avatar: 'assets/img/ambedkar.jpg',
        duration_sec: 45,
        likes: ['cmem_priyadarshi', 'cmem_ananya', 'cmem_rohit'],
        comments_count: 12,
        is_featured: true,
        created_at: now
      },
      {
        id: 'reel_2',
        title: 'Navigating High Court Chamber Culture',
        caption: 'Advice for first-generation advocates walking into courtrooms on Day 1. You belong here. #FirstGenLitigator #LegalAid',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
        thumbnail_url: 'https://images.unsplash.com/photo-1453728013993-6d66e9c9123a?auto=format&fit=crop&w=400&h=700&q=80',
        author_name: 'Adv. Priyadarshi Kumar',
        author_handle: 'priyadarshi_law',
        author_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80',
        duration_sec: 60,
        likes: ['cmem_ananya', 'cmem_meena'],
        comments_count: 8,
        is_featured: true,
        created_at: now
      },
      {
        id: 'reel_3',
        title: 'Filing an RTI for Representation Data',
        caption: '3 essential statutory clauses you must include under Section 6 of the RTI Act when seeking judicial roster data. #RTI #LegalResearch',
        video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
        thumbnail_url: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744?auto=format&fit=crop&w=400&h=700&q=80',
        author_name: 'Dr. Ananya Gautam',
        author_handle: 'ananya_gautam',
        author_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80',
        duration_sec: 52,
        likes: ['cmem_rohit', 'cmem_meena'],
        comments_count: 4,
        is_featured: false,
        created_at: now
      }
    ],

    community_reports: [
      {
        id: 'rep_sample_1',
        reporter_id: 'cmem_rohit',
        target_type: 'post',
        target_id: 'post_4',
        target_preview: 'Are there research fellowships currently accepting applications...',
        reason: 'spam',
        status: 'pending',
        action_taken: '',
        reviewed_by: null,
        created_at: now
      }
    ],

    community_notifications: [
      {
        id: 'notif_1',
        recipient_id: 'cmem_priyadarshi',
        actor_id: 'cmem_ananya',
        actor_name: 'Dr. Ananya Gautam',
        actor_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&h=200&q=80',
        type: 'like',
        target_post_id: 'post_1',
        text: 'liked your pinned announcement on Legal Dispatch Network.',
        is_read: false,
        created_at: now
      },
      {
        id: 'notif_2',
        recipient_id: 'cmem_priyadarshi',
        actor_id: 'cmem_rohit',
        actor_name: 'Rohit Meshram',
        actor_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80',
        type: 'follow',
        target_post_id: null,
        text: 'started following you.',
        is_read: false,
        created_at: now
      }
    ]
  };
}

class Database {
  constructor() {
    this.memoryData = null;
    this.init();
  }

  init() {
    try {
      try {
        if (!fs.existsSync(DATA_DIR)) {
          fs.mkdirSync(DATA_DIR, { recursive: true });
        }
      } catch (dirErr) {
        // Read-only serverless environment
      }

      let raw = null;
      if (fs.existsSync(TMP_DB_FILE)) {
        try { raw = fs.readFileSync(TMP_DB_FILE, 'utf-8'); } catch (e) {}
      }
      if (!raw && fs.existsSync(DB_FILE)) {
        try { raw = fs.readFileSync(DB_FILE, 'utf-8'); } catch (e) {}
      }

      if (!raw) {
        const seed = getInitialSeed();
        this.memoryData = seed;
        try {
          if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
          fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
        } catch (e) {}
        try {
          fs.writeFileSync(TMP_DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
        } catch (e) {}
      } else {
        this.memoryData = JSON.parse(raw);

        // Ensure new community collections exist in legacy db.json files
        const defaultSeed = getInitialSeed();
        let changed = false;
        for (const key of Object.keys(defaultSeed)) {
          if (!this.memoryData[key] || (Array.isArray(defaultSeed[key]) && this.memoryData[key].length === 0 && defaultSeed[key].length > 0)) {
            this.memoryData[key] = defaultSeed[key];
            changed = true;
          }
        }
        if (this.memoryData.navigation && !this.memoryData.navigation.some(n => n.id === 'nav_community')) {
          this.memoryData.navigation.push({
            id: 'nav_community',
            area: 'header',
            label: 'Community',
            url: 'community.html',
            order_index: 7,
            is_visible: true
          });
          changed = true;
        }

        // Ensure membership_id and auth_provider exist on members
        if (this.memoryData.community_members) {
          this.memoryData.community_members.forEach((m, idx) => {
            if (!m.membership_id) {
              m.membership_id = `ALC-MEM-${194700 + idx + 1}`;
              changed = true;
            }
            if (!m.auth_provider) {
              m.auth_provider = m.handle === 'ananya_gautam' ? 'google' : m.handle === 'rohit_meshram' ? 'whatsapp' : 'email';
              changed = true;
            }
          });
        }
        if (changed) {
          this.save();
        }
      }
    } catch (err) {
      console.warn('Filesystem persistence warning (using in-memory fallback):', err.message);
      if (!this.memoryData) {
        this.memoryData = getInitialSeed();
      }
    }
  }

  get(collection) {
    if (!this.memoryData[collection]) {
      this.memoryData[collection] = [];
    }
    return this.memoryData[collection];
  }

  save() {
    const jsonStr = JSON.stringify(this.memoryData, null, 2);

    // 1. Write to local repo DATA_DIR
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempFile = path.join(DATA_DIR, 'db.tmp.' + Date.now() + '.' + Math.random().toString(36).substr(2, 4));
      fs.writeFileSync(tempFile, jsonStr, 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      // Expected in read-only serverless filesystems
    }

    // 2. Also write to serverless writable /tmp directory
    try {
      const tmpTemp = TMP_DB_FILE + '.tmp.' + Date.now() + '.' + Math.random().toString(36).substr(2, 4);
      fs.writeFileSync(tmpTemp, jsonStr, 'utf-8');
      fs.renameSync(tmpTemp, TMP_DB_FILE);
    } catch (err) {
      // Ignore tmp errors
    }
  }

  logAction(userEmail, action, entityType, entityId, details = '') {
    const log = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      user_email: userEmail || 'anonymous',
      action,
      entity_type: entityType,
      entity_id: entityId || '',
      details: typeof details === 'object' ? JSON.stringify(details) : String(details),
      created_at: new Date().toISOString()
    };
    if (!this.memoryData.audit_logs) this.memoryData.audit_logs = [];
    this.memoryData.audit_logs.unshift(log);
    // Keep max 1000 logs
    if (this.memoryData.audit_logs.length > 1000) {
      this.memoryData.audit_logs = this.memoryData.audit_logs.slice(0, 1000);
    }
    this.save();
    return log;
  }
}

const db = new Database();

module.exports = {
  db,
  hashPassword,
  verifyPassword
};
