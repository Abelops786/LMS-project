--
-- PostgreSQL database dump
--

\restrict 3T5WAFIVA7MDKPhkDkxt8SpqG5pNOVa9v9LKsMwRFfRgbzG5lruCaS1Rfqu6xlB

-- Dumped from database version 18.1
-- Dumped by pg_dump version 18.1

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: postgres
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO postgres;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: postgres
--

COMMENT ON SCHEMA public IS '';


--
-- Name: AccountStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."AccountStatus" AS ENUM (
    'ACTIVE',
    'INACTIVE',
    'DEACTIVATED',
    'EX_EMPLOYEE'
);


ALTER TYPE public."AccountStatus" OWNER TO postgres;

--
-- Name: CertStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."CertStatus" AS ENUM (
    'PENDING',
    'APPROVED',
    'REJECTED'
);


ALTER TYPE public."CertStatus" OWNER TO postgres;

--
-- Name: CourseStatus; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."CourseStatus" AS ENUM (
    'DRAFT',
    'REVIEW',
    'PUBLISHED'
);


ALTER TYPE public."CourseStatus" OWNER TO postgres;

--
-- Name: NotificationType; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."NotificationType" AS ENUM (
    'INFO',
    'SUCCESS',
    'ALERT'
);


ALTER TYPE public."NotificationType" OWNER TO postgres;

--
-- Name: Role; Type: TYPE; Schema: public; Owner: postgres
--

CREATE TYPE public."Role" AS ENUM (
    'STUDENT',
    'INSTRUCTOR',
    'ADMIN',
    'EXTERNAL'
);


ALTER TYPE public."Role" OWNER TO postgres;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: AssessmentAttempt; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."AssessmentAttempt" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "quizId" text NOT NULL,
    score double precision NOT NULL,
    "startTime" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "endTime" timestamp(3) without time zone,
    "isPassed" boolean DEFAULT false NOT NULL
);


ALTER TABLE public."AssessmentAttempt" OWNER TO postgres;

--
-- Name: Batch; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Batch" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    title text NOT NULL,
    "startDate" timestamp(3) without time zone NOT NULL,
    "endDate" timestamp(3) without time zone,
    "trainerId" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Batch" OWNER TO postgres;

--
-- Name: Certificate; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Certificate" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "courseId" text NOT NULL,
    "uniqueVerifyId" text NOT NULL,
    "issueDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "pdfUrl" text NOT NULL,
    status text DEFAULT 'VALID'::text NOT NULL
);


ALTER TABLE public."Certificate" OWNER TO postgres;

--
-- Name: Course; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Course" (
    id text NOT NULL,
    title text NOT NULL,
    description text,
    "instructorId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    status public."CourseStatus" DEFAULT 'DRAFT'::public."CourseStatus" NOT NULL
);


ALTER TABLE public."Course" OWNER TO postgres;

--
-- Name: EngagementMetric; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."EngagementMetric" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "lessonId" text NOT NULL,
    "uniqueSeconds" integer DEFAULT 0 NOT NULL,
    "totalSeconds" integer DEFAULT 0 NOT NULL,
    "lastPlaybackSpeed" double precision DEFAULT 1.0 NOT NULL,
    "lastPosition" integer DEFAULT 0 NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."EngagementMetric" OWNER TO postgres;

--
-- Name: Enrollment; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Enrollment" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "courseId" text NOT NULL,
    progress double precision DEFAULT 0 NOT NULL,
    status text DEFAULT 'ENROLLED'::text NOT NULL,
    "quizScore" double precision,
    "batchId" text,
    "enrolledAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Enrollment" OWNER TO postgres;

--
-- Name: ExternalCertificate; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ExternalCertificate" (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text NOT NULL,
    issuer text NOT NULL,
    "dateIssued" timestamp(3) without time zone NOT NULL,
    "credentialId" text,
    "credentialUrl" text,
    "fileUrl" text,
    status public."CertStatus" DEFAULT 'PENDING'::public."CertStatus" NOT NULL,
    comments text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."ExternalCertificate" OWNER TO postgres;

--
-- Name: Lesson; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Lesson" (
    id text NOT NULL,
    "moduleId" text NOT NULL,
    title text NOT NULL,
    "contentUrl" text,
    "contentType" text NOT NULL,
    "order" integer NOT NULL,
    duration integer DEFAULT 0 NOT NULL
);


ALTER TABLE public."Lesson" OWNER TO postgres;

--
-- Name: LessonProgress; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LessonProgress" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "lessonId" text NOT NULL,
    "isCompleted" boolean DEFAULT false NOT NULL,
    "engagementScore" double precision DEFAULT 0 NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."LessonProgress" OWNER TO postgres;

--
-- Name: LiveSession; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."LiveSession" (
    id text NOT NULL,
    "batchId" text NOT NULL,
    title text NOT NULL,
    "meetingUrl" text,
    "meetingId" text,
    "startTime" timestamp(3) without time zone NOT NULL,
    "endTime" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."LiveSession" OWNER TO postgres;

--
-- Name: Module; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Module" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    title text NOT NULL,
    "order" integer NOT NULL
);


ALTER TABLE public."Module" OWNER TO postgres;

--
-- Name: Notification; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Notification" (
    id text NOT NULL,
    "userId" text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    type public."NotificationType" DEFAULT 'INFO'::public."NotificationType" NOT NULL,
    "isRead" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Notification" OWNER TO postgres;

--
-- Name: ProctoringEvent; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."ProctoringEvent" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "attemptId" text,
    "eventType" text NOT NULL,
    "timestamp" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    metadata jsonb
);


ALTER TABLE public."ProctoringEvent" OWNER TO postgres;

--
-- Name: Question; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Question" (
    id text NOT NULL,
    "quizId" text NOT NULL,
    text text NOT NULL,
    options jsonb NOT NULL,
    "correctAnswer" integer NOT NULL
);


ALTER TABLE public."Question" OWNER TO postgres;

--
-- Name: Quiz; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."Quiz" (
    id text NOT NULL,
    "courseId" text NOT NULL,
    "timeLimit" integer NOT NULL,
    "passingScore" integer DEFAULT 80 NOT NULL
);


ALTER TABLE public."Quiz" OWNER TO postgres;

--
-- Name: SessionAttendance; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."SessionAttendance" (
    id text NOT NULL,
    "sessionId" text NOT NULL,
    "userId" text NOT NULL,
    "joinTime" timestamp(3) without time zone,
    "leaveTime" timestamp(3) without time zone,
    "durationInMinutes" integer DEFAULT 0 NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."SessionAttendance" OWNER TO postgres;

--
-- Name: User; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public."User" (
    id text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    name text,
    role public."Role" DEFAULT 'STUDENT'::public."Role" NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    status public."AccountStatus" DEFAULT 'ACTIVE'::public."AccountStatus" NOT NULL
);


ALTER TABLE public."User" OWNER TO postgres;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO postgres;

--
-- Data for Name: AssessmentAttempt; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."AssessmentAttempt" (id, "userId", "quizId", score, "startTime", "endTime", "isPassed") FROM stdin;
\.


--
-- Data for Name: Batch; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Batch" (id, "courseId", title, "startDate", "endDate", "trainerId", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Certificate; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Certificate" (id, "userId", "courseId", "uniqueVerifyId", "issueDate", "pdfUrl", status) FROM stdin;
a4cd92bf-e1bf-47ea-b983-ce984f2c87be	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	c62eaadb-af5e-4a07-b1b5-ca169d25a268	43E1FF90E915	2026-03-05 20:17:30.592	http://localhost:3001/local-uploads/certificates/cert_43E1FF90E915.pdf	VALID
\.


--
-- Data for Name: Course; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Course" (id, title, description, "instructorId", "createdAt", "updatedAt", status) FROM stdin;
6a2f2aa7-8ba6-468b-b23b-edad3dfcf8fa	Digital Transformation Leadership	Leading organizational change in the digital age.	f97d4690-41e2-4891-a734-79840c0fe84b	2026-03-04 16:45:32.129	2026-03-06 15:55:38.458	DRAFT
17fed6e1-ef89-4ff8-adb8-7d751f4593cb	Corporate Compliance 101	Essential guidelines for corporate integrity and regulatory standards.	f97d4690-41e2-4891-a734-79840c0fe84b	2026-03-04 16:45:32.104	2026-03-06 15:55:38.458	DRAFT
9ef58677-7289-478d-ad06-66d4628da9c0	API Test Course	Created via curl	f97d4690-41e2-4891-a734-79840c0fe84b	2026-03-04 17:30:35.348	2026-03-06 15:55:38.458	DRAFT
c62eaadb-af5e-4a07-b1b5-ca169d25a268	The Pronunciation of American English Specialization	his specialization is intended for anyone who wants to achieve clearer, more understandable pronunciation of American English to help them communicate more easily and effectively. Through these four courses, you will learn about and practice consonant and vowel sounds, along with aspects of the “music” of English, including word stress, intonation, and connected speech. Clearer 	f97d4690-41e2-4891-a734-79840c0fe84b	2026-03-04 17:52:51.311	2026-03-06 15:55:38.458	DRAFT
\.


--
-- Data for Name: EngagementMetric; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."EngagementMetric" (id, "userId", "lessonId", "uniqueSeconds", "totalSeconds", "lastPlaybackSpeed", "lastPosition", "updatedAt") FROM stdin;
a801f77c-9b33-45eb-9e01-1ba4d4844b68	f97d4690-41e2-4891-a734-79840c0fe84b	7355a558-00bc-4160-9979-8a20566a0c8b	834	834	1	5	2026-03-04 19:32:41.824
6551f28d-db77-43ef-a5e2-2570f599ff56	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	d9131a71-e6e4-492a-8d45-c146a00a9c26	0	558	1	0	2026-03-04 20:25:12.076
1d96ef83-f4d8-4a5a-a574-525e76aa8696	f97d4690-41e2-4891-a734-79840c0fe84b	997e0afd-d08f-4fb8-9cf3-324d28760a2d	11	11	1	1	2026-03-04 19:07:17.673
4d654e3e-634b-46c6-a4ba-57ec1a299ae1	f97d4690-41e2-4891-a734-79840c0fe84b	d3eb1783-0b4b-493f-ba7f-61e644e8954a	13	13	1	2	2026-03-04 19:07:43.229
40933867-255d-413f-ae28-c36337a89453	f97d4690-41e2-4891-a734-79840c0fe84b	9115affa-5077-4112-9184-b5daf892b342	0	245	1	0	2026-03-04 20:40:52.217
00184851-3081-4eef-8958-7b89e66a1b86	f97d4690-41e2-4891-a734-79840c0fe84b	c73fa673-fdf1-4c20-a6ab-01770ee3f554	0	16	1	0	2026-03-04 21:36:10.461
b349d56b-9941-4978-a3ba-8aebb2c3e96d	f97d4690-41e2-4891-a734-79840c0fe84b	d9131a71-e6e4-492a-8d45-c146a00a9c26	9	9	1	4	2026-03-04 19:30:26.858
b0ca9022-6fd1-4a50-a9eb-b8d3eea8ec16	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	ffb759fb-ffd9-4649-9a14-f936bd6e3473	0	66	1	0	2026-03-05 20:09:55.143
\.


--
-- Data for Name: Enrollment; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Enrollment" (id, "userId", "courseId", progress, status, "quizScore", "batchId", "enrolledAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ExternalCertificate; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ExternalCertificate" (id, "userId", title, issuer, "dateIssued", "credentialId", "credentialUrl", "fileUrl", status, comments, "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Lesson; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Lesson" (id, "moduleId", title, "contentUrl", "contentType", "order", duration) FROM stdin;
7355a558-00bc-4160-9979-8a20566a0c8b	1a90809b-bb81-4897-803f-a9b57f8a64ea	Code of Conduct	https://demo.stream/code-of-conduct	VIDEO	1	0
8b38b70c-317c-4f95-a962-f2b4504ea8cb	1a90809b-bb81-4897-803f-a9b57f8a64ea	Reporting Mechanisms	https://demo.docs/reporting	PDF	2	0
d3eb1783-0b4b-493f-ba7f-61e644e8954a	996c0ab7-a60d-4dcb-8c75-e898a814e05f	Global Regulations	https://demo.stream/bribery	VIDEO	1	0
d952bab9-350b-4757-9b49-ad9fe7887136	996c0ab7-a60d-4dcb-8c75-e898a814e05f	Gift Policies	https://demo.docs/gifts	PDF	2	0
997e0afd-d08f-4fb8-9cf3-324d28760a2d	76f0155f-cbfd-4d00-a2b2-086bb2cc14ab	PII Handling	https://demo.stream/privacy	VIDEO	1	0
52ba0ef0-b650-416c-aebc-8b565ab67889	76f0155f-cbfd-4d00-a2b2-086bb2cc14ab	Subject Access Requests	https://demo.docs/sar	PDF	2	0
d9131a71-e6e4-492a-8d45-c146a00a9c26	0e65faff-6766-495e-941c-9feb25d64a6d	Agile Mindsets	https://demo.stream/agile	VIDEO	1	0
d5e2772c-d513-48bc-b200-dfea4ffd22ea	0e65faff-6766-495e-941c-9feb25d64a6d	Transformation Framework PDF	https://demo.docs/framework	PDF	2	0
63ddb8d0-5428-4791-ad3f-90cc8f0684e9	6e1e1fc7-1931-446d-8652-5882d3354812	Failing Fast	https://demo.stream/fail-fast	VIDEO	1	0
ffb759fb-ffd9-4649-9a14-f936bd6e3473	c5387cb4-e169-4677-8a1e-ba6bb88ee750	testing	http://localhost:3001/api/video/hls/c46eff32-dc1c-4b42-ac82-9fc51ab65743/playlist.m3u8	VIDEO	1	300
9115affa-5077-4112-9184-b5daf892b342	0e65faff-6766-495e-941c-9feb25d64a6d	test	http://localhost:3001/api/video/hls/3f46891c-99b3-49bf-bdbd-0b4a688bc953/playlist.m3u8	VIDEO	3	300
c73fa673-fdf1-4c20-a6ab-01770ee3f554	e480effd-4f86-4063-ae86-d28d67456501	DEMO 	http://localhost:3001/api/video/hls/31076641-964c-4841-9203-c1e100ee5f37/playlist.m3u8	VIDEO	5	300
effd113b-79de-4310-b80e-e972750a48e6	372afa4d-8c82-47f7-a523-a977db03fd15	QUIZ	[\r\n  {\r\n    "id": 1,\r\n    "category": "HTML",\r\n    "difficulty": "easy",\r\n    "question": "Which HTML tag is used to include JavaScript in a webpage?",\r\n    "options": ["<js>", "<javascript>", "<script>", "<code>"],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 2,\r\n    "category": "Technology",\r\n    "difficulty": "easy",\r\n    "question": "Who is the founder of Microsoft?",\r\n    "options": ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Elon Musk"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 3,\r\n    "category": "CSS",\r\n    "difficulty": "easy",\r\n    "question": "What does CSS stand for?",\r\n    "options": ["Computer Style Sheets", "Creative Style Sheets", "Cascading Style Sheets", "Colorful Style Sheets"],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 4,\r\n    "category": "JavaScript",\r\n    "difficulty": "easy",\r\n    "question": "Which language is used to make webpages interactive?",\r\n    "options": ["Python", "JavaScript", "C#", "Java"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 5,\r\n    "category": "HTML",\r\n    "difficulty": "easy",\r\n    "question": "Which HTML tag creates a hyperlink?",\r\n    "options": ["<link>", "<a>", "<href>", "<url>"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 6,\r\n    "category": "CSS",\r\n    "difficulty": "easy",\r\n    "question": "Which CSS property changes the text color?",\r\n    "options": ["font-color", "text-color", "color", "background-color"],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 7,\r\n    "category": "HTML",\r\n    "difficulty": "easy",\r\n    "question": "Which HTML tag displays an image?",\r\n    "options": ["<img>", "<image>", "<picture>", "<src>"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 8,\r\n    "category": "Internet",\r\n    "difficulty": "easy",\r\n    "question": "Which protocol is used for secure websites?",\r\n    "options": ["HTTP", "HTTPS", "FTP", "SMTP"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 9,\r\n    "category": "Database",\r\n    "difficulty": "easy",\r\n    "question": "Which database is commonly used with WordPress?",\r\n    "options": ["MongoDB", "MySQL", "PostgreSQL", "SQLite"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 10,\r\n    "category": "JavaScript",\r\n    "difficulty": "easy",\r\n    "question": "Which keyword declares a variable in JavaScript?",\r\n    "options": ["var", "int", "string", "float"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 11,\r\n    "category": "HTML",\r\n    "difficulty": "medium",\r\n    "question": "Which HTML tag is used to define a table row?",\r\n    "options": ["<td>", "<th>", "<tr>", "<table>"],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 12,\r\n    "category": "CSS",\r\n    "difficulty": "medium",\r\n    "question": "Which CSS property controls spacing inside an element?",\r\n    "options": ["margin", "padding", "spacing", "border"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 13,\r\n    "category": "JavaScript",\r\n    "difficulty": "medium",\r\n    "question": "Which method converts JSON to a JavaScript object?",\r\n    "options": ["JSON.parse()", "JSON.stringify()", "JSON.convert()", "JSON.object()"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 14,\r\n    "category": "Web Development",\r\n    "difficulty": "medium",\r\n    "question": "Which framework is commonly used for building UI components?",\r\n    "options": ["Laravel", "React", "Django", "Flask"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 15,\r\n    "category": "CSS",\r\n    "difficulty": "medium",\r\n    "question": "Which property is used to make a flex container?",\r\n    "options": ["display:flex", "flex:container", "position:flex", "layout:flex"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 16,\r\n    "category": "JavaScript",\r\n    "difficulty": "medium",\r\n    "question": "Which symbol is used for strict equality comparison?",\r\n    "options": ["==", "=", "===", "!="],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 17,\r\n    "category": "Internet",\r\n    "difficulty": "medium",\r\n    "question": "What does DNS stand for?",\r\n    "options": ["Domain Name System", "Digital Network Service", "Domain Network Setup", "Dynamic Name Server"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 18,\r\n    "category": "WordPress",\r\n    "difficulty": "medium",\r\n    "question": "Which plugin is commonly used for SEO in WordPress?",\r\n    "options": ["Elementor", "WooCommerce", "Yoast SEO", "WPForms"],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 19,\r\n    "category": "JavaScript",\r\n    "difficulty": "hard",\r\n    "question": "Which function runs code after a delay in JavaScript?",\r\n    "options": ["setDelay()", "setTimeout()", "wait()", "runLater()"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 20,\r\n    "category": "CSS",\r\n    "difficulty": "hard",\r\n    "question": "Which CSS property controls the stacking order of elements?",\r\n    "options": ["z-index", "layer", "stack", "depth"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 21,\r\n    "category": "HTML",\r\n    "difficulty": "hard",\r\n    "question": "Which HTML attribute specifies an alternate text for an image?",\r\n    "options": ["title", "alt", "src", "description"],\r\n    "correctAnswer": 1\r\n  },\r\n  {\r\n    "id": 22,\r\n    "category": "Web Development",\r\n    "difficulty": "hard",\r\n    "question": "Which HTTP method is used to update data in APIs?",\r\n    "options": ["GET", "POST", "PUT", "FETCH"],\r\n    "correctAnswer": 2\r\n  },\r\n  {\r\n    "id": 23,\r\n    "category": "JavaScript",\r\n    "difficulty": "hard",\r\n    "question": "Which array method adds an element to the end of an array?",\r\n    "options": ["push()", "append()", "add()", "insert()"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 24,\r\n    "category": "Database",\r\n    "difficulty": "hard",\r\n    "question": "Which SQL command is used to retrieve data?",\r\n    "options": ["SELECT", "GET", "FETCH", "RETRIEVE"],\r\n    "correctAnswer": 0\r\n  },\r\n  {\r\n    "id": 25,\r\n    "category": "Web Development",\r\n    "difficulty": "hard",\r\n    "question": "Which tool is used to manage JavaScript packages?",\r\n    "options": ["Composer", "NPM", "Pip", "Gradle"],\r\n    "correctAnswer": 1\r\n  }\r\n]	ASSESSMENT	1	300
75e062cd-1f26-45ea-a634-c158131ea4e7	c5387cb4-e169-4677-8a1e-ba6bb88ee750	Quiz	[\n  {\n    "id": 1,\n    "category": "HTML",\n    "difficulty": "easy",\n    "question": "Which HTML tag is used to include JavaScript in a webpage?",\n    "options": ["<js>", "<javascript>", "<script>", "<code>"],\n    "correctAnswer": 2\n  },\n  {\n    "id": 2,\n    "category": "Technology",\n    "difficulty": "easy",\n    "question": "Who is the founder of Microsoft?",\n    "options": ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Elon Musk"],\n    "correctAnswer": 1\n  },\n  {\n    "id": 3,\n    "category": "CSS",\n    "difficulty": "easy",\n    "question": "What does CSS stand for?",\n    "options": ["Computer Style Sheets", "Creative Style Sheets", "Cascading Style Sheets", "Colorful Style Sheets"],\n    "correctAnswer": 2\n  }\n]	ASSESSMENT	2	300
\.


--
-- Data for Name: LessonProgress; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LessonProgress" (id, "userId", "lessonId", "isCompleted", "engagementScore", "updatedAt") FROM stdin;
f4c5adc5-56a2-4c51-a1e7-25af621a4fbe	f97d4690-41e2-4891-a734-79840c0fe84b	52ba0ef0-b650-416c-aebc-8b565ab67889	t	0	2026-03-04 19:07:32.918
f6dc51aa-8c8c-4de4-a601-82bda9843dfa	f97d4690-41e2-4891-a734-79840c0fe84b	d952bab9-350b-4757-9b49-ad9fe7887136	t	0	2026-03-04 19:07:44.088
fb222fd6-a43d-4423-b7be-ea9a022359f6	f97d4690-41e2-4891-a734-79840c0fe84b	9115affa-5077-4112-9184-b5daf892b342	f	0	2026-03-04 20:40:52.226
0d0cbb3b-35a2-4558-bc98-67797cdfadc4	f97d4690-41e2-4891-a734-79840c0fe84b	c73fa673-fdf1-4c20-a6ab-01770ee3f554	f	0	2026-03-04 21:36:10.467
8fed487a-4202-4f57-9eeb-99de5e9897d7	f97d4690-41e2-4891-a734-79840c0fe84b	75e062cd-1f26-45ea-a634-c158131ea4e7	t	0	2026-03-05 19:57:09.395
a1e6afa7-47d3-4e64-ab87-b0aa98463aae	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	ffb759fb-ffd9-4649-9a14-f936bd6e3473	f	0	2026-03-05 20:09:55.147
c490b482-2a8b-40b9-b994-51389e42a942	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	75e062cd-1f26-45ea-a634-c158131ea4e7	t	0	2026-03-05 20:18:57.847
\.


--
-- Data for Name: LiveSession; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."LiveSession" (id, "batchId", title, "meetingUrl", "meetingId", "startTime", "endTime", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: Module; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Module" (id, "courseId", title, "order") FROM stdin;
1a90809b-bb81-4897-803f-a9b57f8a64ea	17fed6e1-ef89-4ff8-adb8-7d751f4593cb	Ethics & Integrity	1
996c0ab7-a60d-4dcb-8c75-e898a814e05f	17fed6e1-ef89-4ff8-adb8-7d751f4593cb	Anti-Bribery Standards	2
76f0155f-cbfd-4d00-a2b2-086bb2cc14ab	17fed6e1-ef89-4ff8-adb8-7d751f4593cb	Data Privacy (GDPR)	3
0e65faff-6766-495e-941c-9feb25d64a6d	6a2f2aa7-8ba6-468b-b23b-edad3dfcf8fa	Digital Strategy	1
6e1e1fc7-1931-446d-8652-5882d3354812	6a2f2aa7-8ba6-468b-b23b-edad3dfcf8fa	Innovation Culture	2
e480effd-4f86-4063-ae86-d28d67456501	9ef58677-7289-478d-ad06-66d4628da9c0	test	1
c5387cb4-e169-4677-8a1e-ba6bb88ee750	c62eaadb-af5e-4a07-b1b5-ca169d25a268	test	1
372afa4d-8c82-47f7-a523-a977db03fd15	9ef58677-7289-478d-ad06-66d4628da9c0	API QUIZ	2
\.


--
-- Data for Name: Notification; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Notification" (id, "userId", title, message, type, "isRead", "createdAt") FROM stdin;
\.


--
-- Data for Name: ProctoringEvent; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."ProctoringEvent" (id, "userId", "attemptId", "eventType", "timestamp", metadata) FROM stdin;
858b020f-e470-40d9-b1e3-95f284191ad7	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:07:40.338	{"timestamp": "2026-03-04T19:07:40.270Z"}
dfc40de0-efe5-49c2-9e59-aea8571de8b9	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:07:40.339	{"timestamp": "2026-03-04T19:07:40.269Z"}
23479b3e-88bb-4de6-81cb-cc63c7d2548b	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:07:42.588	{"timestamp": "2026-03-04T19:07:42.578Z"}
63f67874-d766-4853-b56a-91e0f425e4b1	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:07:42.589	{"timestamp": "2026-03-04T19:07:42.579Z"}
9f05c142-ac09-4434-b15e-98a33b201d5a	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:07:52.753	{"timestamp": "2026-03-04T19:07:52.672Z"}
61a2de64-4626-40bd-8a49-02b939c502e5	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:07:55.037	{"timestamp": "2026-03-04T19:07:54.970Z"}
9f3e749e-b673-4195-adfd-6635aad3cddf	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-04 19:08:08.142	{"timestamp": "2026-03-04T19:08:07.884Z"}
2a4624c8-f252-4df1-aa76-22d2ff53f9b2	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:08:08.141	{"timestamp": "2026-03-04T19:08:07.881Z"}
22a4a879-5bf5-4330-ad6f-21aacfe84c46	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:13:51.6	{"timestamp": "2026-03-04T19:13:51.569Z"}
7e38ab90-c9a8-4deb-a683-ae7366e960d4	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:14:55.933	{"timestamp": "2026-03-04T19:14:55.824Z"}
34e6c4be-dad2-4c5c-a5fa-9277752bbb88	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:20:28.658	{"timestamp": "2026-03-04T19:20:27.067Z"}
7f78042e-7eaf-4c8e-ab54-c78556139515	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:20:28.659	{"timestamp": "2026-03-04T19:20:28.219Z"}
84592f26-97db-4211-9455-e8f39da52602	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-04 19:20:28.869	{"timestamp": "2026-03-04T19:20:28.223Z"}
400a4900-ba8c-442f-bb25-f5b1f31374f4	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:33:09.688	{"timestamp": "2026-03-04T19:33:09.653Z"}
be59e9f0-0526-4972-8b41-0bfede048aeb	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:33:09.693	{"timestamp": "2026-03-04T19:33:09.655Z"}
9287d875-f201-425c-af27-928dffb25d8f	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:58:11.678	{"timestamp": "2026-03-04T19:58:11.631Z"}
a1e3da0e-9927-46f8-bb63-5e04971c43f8	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:58:16.426	{"timestamp": "2026-03-04T19:58:16.410Z"}
a07a1604-2d61-45f2-900e-aae2f3817b44	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:58:19.044	{"timestamp": "2026-03-04T19:58:19.021Z"}
b8bb6fba-396a-4fc9-9978-a629e20f8117	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:58:20.603	{"timestamp": "2026-03-04T19:58:20.579Z"}
0740a9dc-dd26-4cf9-add0-a5713b241bb6	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:58:20.712	{"timestamp": "2026-03-04T19:58:20.673Z"}
ff8fdb6a-d931-4ae1-95d7-bbce4a737eb0	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-04 19:58:21.224	{"timestamp": "2026-03-04T19:58:21.099Z"}
9c20a0e0-cb36-4997-8630-816d656c1157	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:58:21.241	{"timestamp": "2026-03-04T19:58:21.162Z"}
10e0a309-4b51-485a-9c37-926165530a84	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:58:28.775	{"timestamp": "2026-03-04T19:58:28.721Z"}
c97c1ccc-6d4a-4848-85da-1f0f3a992d3e	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:59:09.318	{"timestamp": "2026-03-04T19:59:09.293Z"}
5f80606a-d75b-4b6a-b9e0-2f4afc5bc255	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:59:10.673	{"timestamp": "2026-03-04T19:59:10.663Z"}
2cb0d1f9-0b5c-471d-bec7-ba62af0be8be	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:59:12.496	{"timestamp": "2026-03-04T19:59:12.476Z"}
f1897071-a62a-42b4-96fd-094893648f5c	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:59:17.273	{"timestamp": "2026-03-04T19:59:17.226Z"}
d66027c9-eac9-4040-90d1-0a2fedf8c0b6	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:59:19.435	{"timestamp": "2026-03-04T19:59:19.420Z"}
89a92831-fa54-4c2f-b0e4-a381ee7b096a	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:59:32.759	{"timestamp": "2026-03-04T19:59:32.729Z"}
357434e2-938e-4491-8033-540ed2dde035	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 19:59:41.436	{"timestamp": "2026-03-04T19:59:41.370Z"}
7d1a8fd7-c8ca-4046-b509-6998d3c7eca5	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 19:59:41.446	{"timestamp": "2026-03-04T19:59:41.430Z"}
eb9e0e74-2aad-4ca3-a3aa-b435a3d7f4b0	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-04 19:59:41.447	{"timestamp": "2026-03-04T19:59:41.441Z"}
dae2a71c-9299-4714-ab15-d84a64b23c4c	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 20:06:11.822	{"timestamp": "2026-03-04T20:06:11.702Z"}
0edcc8c4-1177-4924-b29b-112d35d3f2ac	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 20:06:27.545	{"timestamp": "2026-03-04T20:06:27.484Z"}
52296bc8-1ef7-4eb5-8a61-b293f0555e24	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 20:06:45.069	{"timestamp": "2026-03-04T20:06:45.040Z"}
bffc987d-181b-45e4-9c90-2a73b0599248	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-04 20:07:14.628	{"timestamp": "2026-03-04T20:07:14.618Z"}
b157e9ae-f157-446d-898c-a62a2b4ade47	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-04 20:07:19.085	{"timestamp": "2026-03-04T20:07:19.064Z"}
8cd44128-207f-4a43-be92-0df699342a78	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	WINDOW_FOCUS	2026-03-04 20:09:24.916	{"timestamp": "2026-03-04T20:09:24.882Z"}
15f3d2ab-1c0b-4ec1-82dc-d3cdec8349fb	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	WINDOW_BLUR	2026-03-04 20:09:24.932	{"timestamp": "2026-03-04T20:09:24.881Z"}
5aee0e2f-d223-45f3-9aec-f093ef6b88b7	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	VIDEO_PLAY	2026-03-04 20:10:27.923	{"timestamp": "2026-03-04T20:10:27.914Z"}
d389f4d0-11da-43f2-89b3-043b441a5ce9	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	WINDOW_BLUR	2026-03-04 20:10:57.805	{"timestamp": "2026-03-04T20:10:57.746Z"}
e4070608-aa76-4149-8b12-f27f653ede4f	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	TAB_SWITCH	2026-03-04 20:10:57.806	{"timestamp": "2026-03-04T20:10:57.751Z"}
2a4c2223-60b1-4a77-bb69-f29bf2877ad7	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	WINDOW_FOCUS	2026-03-04 20:12:38.582	{"timestamp": "2026-03-04T20:12:38.565Z"}
2f0b1edb-d16e-4572-837b-14aace39b1df	fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	\N	WINDOW_BLUR	2026-03-04 20:12:41.206	{"timestamp": "2026-03-04T20:12:41.197Z"}
ba752ca1-d473-42c8-8fe7-4ed1ae973c69	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-06 17:18:21.367	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T17:18:21.250Z"}
8e866cca-e829-43f0-8b28-9f62637798b9	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-06 17:22:59.858	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T17:22:59.794Z"}
183b5e96-31e3-4958-be6b-89430f1b6bdb	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-06 17:23:00.05	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T17:22:59.798Z"}
71f1e14d-2ee0-4a63-8c42-dc82e13bd857	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-06 17:23:00.052	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T17:23:00.042Z"}
50aa0eaf-b003-4800-bea9-b8e0227f5218	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-06 18:00:44.953	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T18:00:44.925Z"}
f46601c9-5e16-4c83-9ec6-948c9e26880c	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-06 18:00:45.318	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T18:00:45.292Z"}
5c640ccd-39a7-438b-b9a6-62089b0a912c	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-06 18:00:45.338	{"lessonId": "effd113b-79de-4310-b80e-e972750a48e6", "timestamp": "2026-03-06T18:00:45.295Z"}
4e7287ec-f704-4a0d-8ffa-772998161c5a	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-06 18:07:00.479	{"lessonId": "c73fa673-fdf1-4c20-a6ab-01770ee3f554", "timestamp": "2026-03-06T18:07:00.348Z"}
d9015fc0-0ec3-4146-81bf-73a558bfbe75	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-06 18:07:00.385	{"lessonId": "c73fa673-fdf1-4c20-a6ab-01770ee3f554", "timestamp": "2026-03-06T18:07:00.343Z"}
edae439b-8e79-4d8d-9fde-21bfc7a9e988	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_FOCUS	2026-03-06 18:07:20.42	{"lessonId": "c73fa673-fdf1-4c20-a6ab-01770ee3f554", "timestamp": "2026-03-06T18:07:20.391Z"}
361ef829-80d3-43fb-8fc8-e1f9feaccb8b	f97d4690-41e2-4891-a734-79840c0fe84b	\N	WINDOW_BLUR	2026-03-06 20:13:44.132	{"lessonId": "c73fa673-fdf1-4c20-a6ab-01770ee3f554", "timestamp": "2026-03-06T20:13:44.096Z"}
7b04008c-8960-436e-b222-91fa98e067e4	f97d4690-41e2-4891-a734-79840c0fe84b	\N	TAB_SWITCH	2026-03-06 20:13:44.135	{"lessonId": "c73fa673-fdf1-4c20-a6ab-01770ee3f554", "timestamp": "2026-03-06T20:13:44.098Z"}
\.


--
-- Data for Name: Question; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Question" (id, "quizId", text, options, "correctAnswer") FROM stdin;
0e96790b-e29a-470e-88e7-e6bce099d777	28cae62a-e3e6-4807-9c95-96d2bb60fd4a	What is the primary goal of corporate compliance?	["Maximize profit", "Ensure legal & ethical behavior", "Reduce employee count", "Marketing"]	1
3ea13cd0-6d06-47fa-8dd8-621ab8b9115f	28cae62a-e3e6-4807-9c95-96d2bb60fd4a	Which regulation governs data privacy in the EU?	["HIPAA", "CCPA", "GDPR", "FERPA"]	2
6ee67228-0c8d-4b67-a048-2b9771789154	28cae62a-e3e6-4807-9c95-96d2bb60fd4a	What should an employee do when witnessing a bribe?	["Ignore it", "Join in", "Report via official channels", "Tell a friend"]	2
382a7fa7-f49d-4e82-a2ae-19c5020ee43e	28cae62a-e3e6-4807-9c95-96d2bb60fd4a	Is "Conflict of Interest" a compliance concern?	["True", "False"]	0
240ba739-6739-4a4a-9c8b-a80e8a1c5f5f	28cae62a-e3e6-4807-9c95-96d2bb60fd4a	How often should compliance training be refreshed?	["Never", "Once every 10 years", "Annually/Regularly", "Only on hire"]	2
\.


--
-- Data for Name: Quiz; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."Quiz" (id, "courseId", "timeLimit", "passingScore") FROM stdin;
28cae62a-e3e6-4807-9c95-96d2bb60fd4a	17fed6e1-ef89-4ff8-adb8-7d751f4593cb	15	80
\.


--
-- Data for Name: SessionAttendance; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."SessionAttendance" (id, "sessionId", "userId", "joinTime", "leaveTime", "durationInMinutes", "createdAt") FROM stdin;
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public."User" (id, email, password, name, role, "createdAt", "updatedAt", status) FROM stdin;
f97d4690-41e2-4891-a734-79840c0fe84b	admin@demo.com	$2b$10$8nW8f/BeHx9qpIwmQuK2Juw.cXxMmpjG9khQdKUt6ancs2MayzMw6	Admin User	ADMIN	2026-03-04 16:45:32.071	2026-03-04 16:45:32.071	ACTIVE
fb2c8d2a-a860-4ee5-ad06-5ee3f45309be	student@demo.com	$2b$10$8nW8f/BeHx9qpIwmQuK2Juw.cXxMmpjG9khQdKUt6ancs2MayzMw6	Demo Student	STUDENT	2026-03-04 16:45:32.1	2026-03-04 17:59:09.371	ACTIVE
34b75ae6-e50c-4542-af95-c9a8267b23e7	jawaddigitalminds@gmail.com	$2b$10$0pLqIhF1S.zt.QzpuRzZc.SmruysyCyb8kK.xbb.MZnY90wpHBj3O	Jawad	STUDENT	2026-03-05 21:05:33.769	2026-03-05 21:05:33.769	ACTIVE
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
a1273d69-93e0-48ed-9177-39639dd92ea3	689614644ca8750c0c3a6a3a7439cabcbf30c87e57021ee23165fd817f28a8fd	2026-03-04 21:45:19.904207+05	20260303221812_init	\N	\N	2026-03-04 21:45:19.831321+05	1
3d6caaf6-99c9-434d-b640-09432ecb8ea9	0f414060cf13979a4a0a8b2ec7e608e423fe78c0294ef1e85637dac6ec8dcd1b	2026-03-04 21:45:19.911197+05	20260303223522_fix_relations	\N	\N	2026-03-04 21:45:19.905076+05	1
cbcca75f-ff2a-4491-9a3d-5cb4be2efaf7	5050807701a51f83d92bcaf4474ca1861fa20e14042b827711fa0385d627cd59	2026-03-04 21:45:19.915045+05	20260304153556_add_passing_score	\N	\N	2026-03-04 21:45:19.912038+05	1
bc0458e5-9dac-4b1f-a4ad-8a805095a813	fbe7dbf19171b954266fb0bb9b7738e4b55a959c5e3d1f4de4ee09bf49a4678a	2026-03-04 21:45:19.919059+05	20260304155243_add_user_is_active	\N	\N	2026-03-04 21:45:19.915895+05	1
0f12c158-2d8a-4fe8-a8e1-3d8028b82ef9	0cad5d423fcf682ac02a98857f89e67c716c468ea88de3f09b5653d3c87d5a7c	2026-03-04 21:45:21.913061+05	20260304164521_add_engagement_and_governance	\N	\N	2026-03-04 21:45:21.712407+05	1
\.


--
-- Name: AssessmentAttempt AssessmentAttempt_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttempt"
    ADD CONSTRAINT "AssessmentAttempt_pkey" PRIMARY KEY (id);


--
-- Name: Batch Batch_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Batch"
    ADD CONSTRAINT "Batch_pkey" PRIMARY KEY (id);


--
-- Name: Certificate Certificate_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Certificate"
    ADD CONSTRAINT "Certificate_pkey" PRIMARY KEY (id);


--
-- Name: Course Course_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Course"
    ADD CONSTRAINT "Course_pkey" PRIMARY KEY (id);


--
-- Name: EngagementMetric EngagementMetric_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."EngagementMetric"
    ADD CONSTRAINT "EngagementMetric_pkey" PRIMARY KEY (id);


--
-- Name: Enrollment Enrollment_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Enrollment"
    ADD CONSTRAINT "Enrollment_pkey" PRIMARY KEY (id);


--
-- Name: ExternalCertificate ExternalCertificate_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExternalCertificate"
    ADD CONSTRAINT "ExternalCertificate_pkey" PRIMARY KEY (id);


--
-- Name: LessonProgress LessonProgress_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LessonProgress"
    ADD CONSTRAINT "LessonProgress_pkey" PRIMARY KEY (id);


--
-- Name: Lesson Lesson_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lesson"
    ADD CONSTRAINT "Lesson_pkey" PRIMARY KEY (id);


--
-- Name: LiveSession LiveSession_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LiveSession"
    ADD CONSTRAINT "LiveSession_pkey" PRIMARY KEY (id);


--
-- Name: Module Module_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Module"
    ADD CONSTRAINT "Module_pkey" PRIMARY KEY (id);


--
-- Name: Notification Notification_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_pkey" PRIMARY KEY (id);


--
-- Name: ProctoringEvent ProctoringEvent_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProctoringEvent"
    ADD CONSTRAINT "ProctoringEvent_pkey" PRIMARY KEY (id);


--
-- Name: Question Question_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Question"
    ADD CONSTRAINT "Question_pkey" PRIMARY KEY (id);


--
-- Name: Quiz Quiz_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Quiz"
    ADD CONSTRAINT "Quiz_pkey" PRIMARY KEY (id);


--
-- Name: SessionAttendance SessionAttendance_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SessionAttendance"
    ADD CONSTRAINT "SessionAttendance_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Certificate_uniqueVerifyId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Certificate_uniqueVerifyId_key" ON public."Certificate" USING btree ("uniqueVerifyId");


--
-- Name: EngagementMetric_userId_lessonId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "EngagementMetric_userId_lessonId_key" ON public."EngagementMetric" USING btree ("userId", "lessonId");


--
-- Name: Enrollment_userId_courseId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Enrollment_userId_courseId_key" ON public."Enrollment" USING btree ("userId", "courseId");


--
-- Name: LessonProgress_userId_lessonId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "LessonProgress_userId_lessonId_key" ON public."LessonProgress" USING btree ("userId", "lessonId");


--
-- Name: Quiz_courseId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "Quiz_courseId_key" ON public."Quiz" USING btree ("courseId");


--
-- Name: SessionAttendance_sessionId_userId_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "SessionAttendance_sessionId_userId_key" ON public."SessionAttendance" USING btree ("sessionId", "userId");


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: postgres
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: AssessmentAttempt AssessmentAttempt_quizId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttempt"
    ADD CONSTRAINT "AssessmentAttempt_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES public."Quiz"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: AssessmentAttempt AssessmentAttempt_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."AssessmentAttempt"
    ADD CONSTRAINT "AssessmentAttempt_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Batch Batch_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Batch"
    ADD CONSTRAINT "Batch_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Batch Batch_trainerId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Batch"
    ADD CONSTRAINT "Batch_trainerId_fkey" FOREIGN KEY ("trainerId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Certificate Certificate_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Certificate"
    ADD CONSTRAINT "Certificate_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Certificate Certificate_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Certificate"
    ADD CONSTRAINT "Certificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Course Course_instructorId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Course"
    ADD CONSTRAINT "Course_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: EngagementMetric EngagementMetric_lessonId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."EngagementMetric"
    ADD CONSTRAINT "EngagementMetric_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES public."Lesson"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: EngagementMetric EngagementMetric_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."EngagementMetric"
    ADD CONSTRAINT "EngagementMetric_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Enrollment Enrollment_batchId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Enrollment"
    ADD CONSTRAINT "Enrollment_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES public."Batch"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Enrollment Enrollment_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Enrollment"
    ADD CONSTRAINT "Enrollment_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Enrollment Enrollment_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Enrollment"
    ADD CONSTRAINT "Enrollment_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ExternalCertificate ExternalCertificate_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ExternalCertificate"
    ADD CONSTRAINT "ExternalCertificate_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: LessonProgress LessonProgress_lessonId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LessonProgress"
    ADD CONSTRAINT "LessonProgress_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES public."Lesson"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: LessonProgress LessonProgress_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LessonProgress"
    ADD CONSTRAINT "LessonProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Lesson Lesson_moduleId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Lesson"
    ADD CONSTRAINT "Lesson_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES public."Module"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: LiveSession LiveSession_batchId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."LiveSession"
    ADD CONSTRAINT "LiveSession_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES public."Batch"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Module Module_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Module"
    ADD CONSTRAINT "Module_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Notification Notification_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Notification"
    ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ProctoringEvent ProctoringEvent_attemptId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProctoringEvent"
    ADD CONSTRAINT "ProctoringEvent_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES public."AssessmentAttempt"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ProctoringEvent ProctoringEvent_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."ProctoringEvent"
    ADD CONSTRAINT "ProctoringEvent_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Question Question_quizId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Question"
    ADD CONSTRAINT "Question_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES public."Quiz"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: Quiz Quiz_courseId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."Quiz"
    ADD CONSTRAINT "Quiz_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES public."Course"(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: SessionAttendance SessionAttendance_sessionId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SessionAttendance"
    ADD CONSTRAINT "SessionAttendance_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES public."LiveSession"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SessionAttendance SessionAttendance_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public."SessionAttendance"
    ADD CONSTRAINT "SessionAttendance_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: postgres
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict 3T5WAFIVA7MDKPhkDkxt8SpqG5pNOVa9v9LKsMwRFfRgbzG5lruCaS1Rfqu6xlB

