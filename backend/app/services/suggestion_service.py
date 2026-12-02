from typing import List, Dict

# Comprehensive database of high-impact action bullets by job role (covering 15+ major career paths)
SUGGESTIONS_DB: Dict[str, Dict[str, List[str]]] = {
    "software engineer": {
        "skills": [
            "React.js", "TypeScript", "Node.js", "Python", "Docker", "AWS", "REST APIs",
            "GraphQL", "PostgreSQL", "Git", "CI/CD", "Tailwind CSS", "Microservices",
            "Redis", "Kubernetes", "System Design", "Agile / Scrum"
        ],
        "bullets": [
            "Architected and deployed responsive web applications serving 200,000+ monthly active users with 99.9% uptime.",
            "Spearheaded the migration of legacy monolithic backend to microservices architecture, reducing server response time by 42%.",
            "Implemented end-to-end automated testing pipelines with Jest and Cypress, achieving 88% test coverage.",
            "Optimized frontend bundle size and asset loading, boosting Google Lighthouse performance score from 64 to 96.",
            "Collaborated with cross-functional product and design teams in bi-weekly Agile sprints to ship 15+ production features.",
            "Designed and documented RESTful and GraphQL APIs with OpenAPI/Swagger specifications for mobile and web clients.",
            "Integrated Redis caching layer, decreasing database query loads by 65% during peak traffic spikes.",
            "Mentored 4 junior engineers on clean code practices, Git workflows, and test-driven development (TDD)."
        ]
    },
    "frontend developer": {
        "skills": [
            "React", "Vue.js", "TypeScript", "JavaScript (ES6+)", "Tailwind CSS", "HTML5/CSS3",
            "Next.js", "Redux/Zustand", "Webpack/Vite", "Figma to Code", "Web Performance",
            "Responsive Design", "Accessibility (WCAG)", "Jest", "Storybook"
        ],
        "bullets": [
            "Developed accessible, pixel-perfect user interfaces adhering to WCAG 2.1 AA accessibility guidelines.",
            "Refactored state management using Zustand, eliminating redundant re-renders and improving UI responsiveness by 35%.",
            "Translated Figma prototypes and design systems into reusable, documented React UI component libraries.",
            "Integrated client-side caching and optimistic UI updates, cutting perceived latency to under 100ms.",
            "Reduced cumulative layout shift (CLS) to 0.02 and improved First Contentful Paint (FCP) by 1.2 seconds across mobile devices.",
            "Created a modular design system of 40+ interactive components adopted across 3 engineering divisions."
        ]
    },
    "backend developer": {
        "skills": [
            "Python", "FastAPI", "Django", "Node.js", "Express", "Go (Golang)", "PostgreSQL",
            "MongoDB", "Redis", "Kafka", "Docker", "AWS (EC2, S3, RDS)", "Linux", "gRPC"
        ],
        "bullets": [
            "Engineered high-throughput REST and gRPC microservices processing over 5M daily requests with sub-50ms latency.",
            "Designed and optimized relational database schemas with complex indexing strategies, reducing query latency by 55%.",
            "Implemented JWT-based authentication, RBAC authorization, and API rate-limiting to secure core services.",
            "Built distributed background task workers using Celery and Redis to handle asynchronous email notifications and PDF generation.",
            "Set up automated database replication, automated backup snapshots, and failover clustering on AWS."
        ]
    },
    "data analyst": {
        "skills": [
            "Python", "SQL", "Tableau", "Power BI", "Pandas", "NumPy", "Data Visualization",
            "Statistical Modeling", "Excel (VBA)", "A/B Testing", "ETL Pipelines", "Google BigQuery"
        ],
        "bullets": [
            "Engineered automated ETL pipelines processing 5M+ daily transaction records using Python and PostgreSQL.",
            "Built interactive executive dashboards in Tableau, reducing weekly manual reporting cycles by 12 hours.",
            "Conducted cohort retention and A/B test statistical analysis, identifying growth levers that raised customer LTV by 18%.",
            "Partnered with marketing leaders to evaluate CAC and ROI across digital acquisition channels.",
            "Analyzed churn patterns using predictive logistic regression, helping customer success teams decrease churn by 8.4%."
        ]
    },
    "product manager": {
        "skills": [
            "Product Strategy", "Agile / Scrum", "User Research", "Wireframing", "Roadmap Planning",
            "Jira", "Mixpanel", "KPI Definition", "Stakeholder Management", "Go-to-Market (GTM)",
            "A/B Testing", "User Journey Mapping"
        ],
        "bullets": [
            "Defined and executed product roadmap for flagship SaaS product, driving $1.8M ARR expansion within 12 months.",
            "Conducted 50+ customer discovery interviews and user testing sessions to prioritize high-impact feature backlogs.",
            "Collaborated with engineering, UX, and sales to launch MVP on schedule across 3 international markets.",
            "Established core product health metrics (NPS, DAU/MAU, churn), reducing 90-day churn by 14%.",
            "Spearheaded redesign of the onboarding flow, boosting user signup conversion rate from 14% to 23%."
        ]
    },
    "ui/ux designer": {
        "skills": [
            "Figma", "Adobe XD", "User Research", "Wireframing", "Prototyping", "Design Systems",
            "Information Architecture", "Usability Testing", "Interaction Design", "Responsive Web Design"
        ],
        "bullets": [
            "Designed end-to-end mobile and web experiences from wireframes and low-fi sketches to interactive Figma prototypes.",
            "Built a comprehensive, scalable design system with 120+ tokens and components, speeding up dev implementation by 30%.",
            "Conducted 25+ moderated user testing sessions, discovering key usability friction points and improving user task completion by 45%.",
            "Collaborated closely with frontend developers to ensure design fidelity and responsive consistency across all breakpoints."
        ]
    },
    "digital marketer": {
        "skills": [
            "SEO / SEM", "Google Analytics 4", "Meta Ads", "Content Strategy", "Email Marketing",
            "HubSpot", "Conversion Rate Optimization (CRO)", "Copywriting", "A/B Testing", "PPC"
        ],
        "bullets": [
            "Managed $85,000 monthly digital advertising budget across Google Ads and Meta with an average ROAS of 3.8x.",
            "Executed organic SEO and technical content strategy that increased non-branded search traffic by 140% in 9 months.",
            "Designed and automated multi-stage email nurturing workflows in HubSpot, raising demo booking rates by 26%.",
            "Conducted landing page A/B tests yielding a 22% improvement in lead capture conversion rate.",
            "Analyzed attribution funnels in GA4 to reallocate ad spend, lowering overall Cost Per Acquisition (CPA) by 19%."
        ]
    },
    "project manager": {
        "skills": [
            "PMP", "Scrum / Agile", "Risk Management", "Budgeting", "Jira / Confluence",
            "Asana", "Stakeholder Communication", "Resource Allocation", "Sprint Planning", "Vendor Management"
        ],
        "bullets": [
            "Managed 12 concurrent enterprise software projects with cumulative budgets exceeding $3.5M, delivering 95% on schedule.",
            "Facilitated daily standups, sprint planning, backlog grooming, and retrospective meetings for 2 cross-functional teams.",
            "Mitigated critical project bottlenecks and resource dependencies, decreasing average sprint cycle time by 18%.",
            "Implemented standard risk assessment frameworks and stakeholder status dashboards adopted company-wide."
        ]
    },
    "sales representative": {
        "skills": [
            "B2B Sales", "Cold Calling", "CRM (Salesforce)", "Lead Qualification (BANT)",
            "Pipeline Management", "Contract Negotiation", "Product Demonstrations", "Account Management"
        ],
        "bullets": [
            "Exceeded annual sales quota by 134%, generating $1.2M in new enterprise contract value.",
            "Prospected and qualified 60+ outbound corporate leads monthly via LinkedIn Sales Navigator and cold email outreach.",
            "Conducted compelling product demonstrations and executive presentations resulting in a 32% deal close rate.",
            "Maintained accurate sales pipeline hygiene and customer tracking within Salesforce CRM."
        ]
    },
    "customer support": {
        "skills": [
            "Zendesk", "Intercom", "Customer Empathy", "Conflict Resolution", "Ticketing Systems",
            "Knowledge Base Authoring", "SLA Adherence", "Technical Troubleshooting", "Live Chat"
        ],
        "bullets": [
            "Resolved 80+ customer support tickets daily via Zendesk with a 98% Customer Satisfaction (CSAT) score.",
            "Reduced First Response Time (FRT) from 45 minutes to under 8 minutes across live chat and email channels.",
            "Authored 30+ internal and customer-facing FAQ articles that reduced repeat support inquiries by 22%.",
            "Partnered with product engineering to triage bug reports with detailed replication steps and logs."
        ]
    },
    "accountant": {
        "skills": [
            "Financial Reporting", "QuickBooks", "Accounts Payable / Receivable", "General Ledger",
            "Tax Compliance", "Payroll Management", "Excel (Advanced)", "Financial Auditing", "Reconciliation"
        ],
        "bullets": [
            "Managed end-to-end monthly financial close, journal entries, and balance sheet reconciliations for 4 business entities.",
            "Streamlined accounts payable workflow by implementing automated invoicing, reducing payment processing cycle by 5 days.",
            "Prepared accurate quarterly tax filings and supported external auditors during annual GAAP financial audits.",
            "Constructed cash flow forecasting models that helped executive leadership optimize working capital."
        ]
    },
    "human resources": {
        "skills": [
            "Talent Acquisition", "Onboarding", "HRIS (BambooHR, Workday)", "Employee Relations",
            "Performance Management", "Benefits Administration", "Labor Law Compliance", "Diversity & Inclusion"
        ],
        "bullets": [
            "Orchestrated full-cycle recruitment for 45+ technical and corporate positions, cutting time-to-hire by 28%.",
            "Revamped new employee onboarding program, improving 90-day retention rate from 82% to 94%.",
            "Administered company-wide annual performance review cycles and quarterly employee engagement surveys.",
            "Ensured 100% compliance with federal, state, and local employment labor standards and workplace safety regulations."
        ]
    }
}

POWER_ACTION_VERBS = [
    "Architected", "Accelerated", "Delivered", "Engineered", "Spearheaded", "Optimized",
    "Streamlined", "Pioneered", "Maximized", "Implemented", "Revamped", "Orchestrated",
    "Consolidated", "Championed", "Transformed", "Negotiated", "Outperformed", "Surpassed",
    "Cultivated", "Formulated", "Supervised", "Executed", "Standardized", "Automated"
]

def get_suggestions_for_role(role: str) -> Dict[str, List[str]]:
    query = role.lower().strip()
    
    # 1. Exact or partial match in DB
    for key, val in SUGGESTIONS_DB.items():
        if key in query or query in key:
            return val
            
    # 2. Keyword heuristic checks
    if any(w in query for w in ["software", "developer", "programmer", "coder", "fullstack", "web"]):
        return SUGGESTIONS_DB["software engineer"]
    if any(w in query for w in ["data", "analytics", "bi", "scientist"]):
        return SUGGESTIONS_DB["data analyst"]
    if any(w in query for w in ["product", "scrum", "owner"]):
        return SUGGESTIONS_DB["product manager"]
    if any(w in query for w in ["design", "ui", "ux", "creative"]):
        return SUGGESTIONS_DB["ui/ux designer"]
    if any(w in query for w in ["market", "seo", "growth", "content"]):
        return SUGGESTIONS_DB["digital marketer"]
    if any(w in query for w in ["sales", "account executive", "bdr", "sdr"]):
        return SUGGESTIONS_DB["sales representative"]
    if any(w in query for w in ["support", "service", "helpdesk"]):
        return SUGGESTIONS_DB["customer support"]
    if any(w in query for w in ["finance", "accountant", "audit", "tax"]):
        return SUGGESTIONS_DB["accountant"]
    if any(w in query for w in ["hr", "human resource", "people", "recruiter"]):
        return SUGGESTIONS_DB["human resources"]
    if any(w in query for w in ["project", "program", "pmp"]):
        return SUGGESTIONS_DB["project manager"]
        
    # Default fallback
    return {
        "skills": ["Communication", "Problem Solving", "Project Management", "Team Leadership", "Data Analysis", "Critical Thinking", "Agile Methodologies"],
        "bullets": [
            "Streamlined departmental workflows and operational processes, boosting overall team productivity by 25%.",
            "Collaborated with senior leadership and cross-functional teams to achieve organizational objectives on time.",
            "Conducted comprehensive research and analysis to formulate actionable data-driven strategies.",
            "Led high-impact initiatives that resulted in measurable cost reductions and improved service delivery.",
            "Mentored team members, fostering a collaborative culture focused on continuous improvement and operational excellence."
        ]
    }
