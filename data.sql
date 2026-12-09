--
-- PostgreSQL database dump
--

\restrict RLVXdJUQfc5z8jdcs8bCuFWEXHOwWydG5mS0cBECEel8W2yqd74fc0bjL5SMCoX

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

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
-- Data for Name: students; Type: TABLE DATA; Schema: public; Owner: -
--

INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (1, 'John', 'Moyo', 12, 'john@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (2, 'Mary', 'Ndlovu', 11, 'mary@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (3, 'Peter', 'Dube', 13, 'peter@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (4, 'Sarah', 'Sibanda', 10, 'sarah@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (8, 'loveness', 'Dube', 10, 'love@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (7, 'junior', 'moyo', 11, 'juju@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (6, 'Jamie', 'Sibanda', 16, 'jamie@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (9, 'chilo', 'sibanda', 13, 'chilo@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (42, 'andile', 'Msago', 20, 'andile@gmail.com');
INSERT INTO public.students (students_id, first_name, surname, age, email) OVERRIDING SYSTEM VALUE VALUES (45, 'limukani', 'luphahla', 22, 'limu@gmail.com');


--
-- Name: students_students_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.students_students_id_seq', 45, true);


--
-- PostgreSQL database dump complete
--

\unrestrict RLVXdJUQfc5z8jdcs8bCuFWEXHOwWydG5mS0cBECEel8W2yqd74fc0bjL5SMCoX

