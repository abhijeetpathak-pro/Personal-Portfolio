# Project source notes

These notes record evidence used for the portfolio's Java learning and project descriptions. The repository inspections were read-only on 17 December 2026. No credentials or secret values are copied here.

The portfolio currently links the Showpass frontend repository only. Its backend details are summarized from source inspection, but the direct backend link is withheld until the committed credentials have been rotated and the exposed repository history cleaned.

## Java training

The owner stated that Java learning is in progress at **DUCAT Institute, Faridabad branch**. The portfolio labels this as current training, not completed certification or professional Java employment.

## Bank App

Source repository: https://github.com/abhijeetpathak-pro/BankApp

Inspected evidence included `README.md`, `src/main/java/com/bank/controller/loginServlet.java`, `TransactionServlet.java`, `LogoutServlet.java`, `src/main/java/com/bank/dao/TransactionDAO.java`, `UserDAO.java`, `src/main/java/com/bank/util/PasswordUtil.java`, `src/main/webapp/dashboard.jsp`, and `src/main/webapp/WEB-INF/bankdb.sql`.

Verified project scope: Java Servlet/JSP web demo with login/logout, session-backed dashboard, deposit/withdrawal transactions, and a short recent transaction list, backed by JDBC/MySQL. Code demonstrates Java classes, packages, simple model/DAO layers, servlets, HTTP sessions, prepared statements, `ResultSet`, collections, try-with-resources, SQL commit/rollback, and PBKDF2-based password hashing. README documents a Java 21 + Tomcat workflow. The repository calls the project educational; it is not a production banking service. Some dashboard analytics are static demo data, and the project documents security hardening gaps.

## Showpass frontend

Source repository: https://github.com/abhijeetpathak-pro/showpass-frontend

Inspected evidence included `package.json`, `client/src/App.tsx`, `client/src/pages/Home.tsx`, `Showtimes.tsx`, `SeatBooking.tsx`, and `client/src/lib/api.ts`.

Verified stack and behavior: React, TypeScript, Vite, Wouter, and Tailwind; browses/searches a film catalogue, selects cinema showtimes, renders an interactive seat map, collects booking details, submits a booking to the API, and displays an in-app receipt. There is no payment step in the inspected user flow.

## Showpass backend

Source repository: https://github.com/abhijeetpathak-pro/showpass-backend

Inspected evidence included `pom.xml`, `Dockerfile`, `src/main/resources/application.properties`, `src/main/java/.../controller/`, `service/`, `model/`, `repository/`, `config/DataSeeder.java`, and the booking/showtime services.

Verified stack and behavior: Java 21, Maven, Spring Boot, Spring MVC, Spring Data JPA/Hibernate, and a MySQL-compatible data store; REST endpoints cover films, theaters, venues, showtimes, seats, and bookings. The backend creates showtime seats, generates a 40-seat layout if absent, computes booking totals, and has external movie-metadata integration code. Code demonstrates controller/service/repository separation, DTOs, JPA relations, streams/collections, Java time types, and transactional service methods.

**Security follow-up:** at inspection time, provider/database credential values were present in committed public source configuration (including `src/main/resources/application.properties` and `config/DataSeeder.java`). Their values are intentionally not reproduced here. Rotate/revoke those credentials, move replacements to environment/secret storage, and consider removing exposed values from Git history. The presence of credentials should be resolved before presenting the backend as production-ready.

## Supplied certificate scans

The user-provided `/home/ubuntu/upload/Certificate.zip` contains 14 certificate PDFs. Each original PDF is copied to `client/public/certificates/`, and each scan is rendered as an optimized WebP preview from that same PDF (no generated or substitute certificate artwork). The portfolio gallery displays all 14 previews and each detail route links to its corresponding source PDF.

- `Certificate/Abhijeet_pathak_EV_Microsoft.pdf`: **EY-Microsoft AI Skills Passport**, certificate of completion, offered by EY and Microsoft. It confirms completion of the general and employability sections plus at least one employability section; no issue date or credential ID appears.
- `Certificate/Abhijeet_pathak_Indi_AI_meta_AI.pdf`: **LLM for Young Developers — Foundational Course**, certificate of participation. The scan displays IndiaAI and Meta together with NASSCOM IT-ITeS SSC and FutureSkills Prime, and shows issue date **14 Dec 2026**; no credential ID appears.
- `Certificate/Code-Ninja.pdf`: Coding Ninjas **Certificate of Participation** for “Build Netflix style Recommendation System using Python and…”. No issue date is visible; added as a distinct portfolio entry.
- `Certificate/Email_Marketing-Juno.pdf`: Juno **Certificate of Completion** for Email Marketing, dated **8 January 2025**. This scan conflicts with the resume's Great Learning issuer label; the portfolio now follows the supplied certificate scan, while the discrepancy is recorded here.
- The other ten scan-backed entries are the LearnVern digital marketing course, IIDE Digital Marketing Fundamentals, Great Learning Prompt Engineering for ChatGPT, Juno Instagram and LinkedIn courses, Juno Google Ads Workshop, WsCube Tech E-Commerce SEO Mastery participation certificate, BE10X AI Tools and ChatGPT Workshop, HP LIFE AI for Beginners, and Office Master Power BI Workshop. Titles, issuers and dates shown in the portfolio are taken from their supplied scans.
