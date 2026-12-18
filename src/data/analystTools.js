// Each entry supplies the label, local icon key and a task for the detail view.
const excel = ["Excel", "excel.cloud.microsoft", "Reconcile source data and summarize monthly performance with pivot tables."];
const sql = ["SQL", "mysql.com", "Join orders to customers and check whether a report counts each order once."];
const bi = ["Power BI", "app.powerbi.com", "Model relationships and write DAX measures for a KPI dashboard."];
const chat = ["ChatGPT", "chatgpt.com", "Turn a business question into a draft analysis plan and check the assumptions."];

export const business = [
  {label: "Office & documentation", items: [
    excel,
    ["Word", "word.cloud.microsoft", "Document business requirements, scope and approval criteria in a BRD."],
    ["PowerPoint", "powerpoint.cloud.microsoft", "Present solution options and their costs to stakeholders."],
    ["OneNote", "onenote.com", "Organize interview notes by stakeholder and open question."],
    ["Notion", "notion.so", "Keep a searchable record of decisions and requirements."],
  ]},
  {label: "Requirements & project management", items: [
    ["Jira", "jira.svg", "Break requirements into user stories with testable acceptance criteria."],
    ["Confluence", "confluence.svg", "Link functional specifications and decision logs to delivery tickets."],
    ["Asana", "asana.com", "Track dependencies and owners for stakeholder sign-off."],
    ["Trello", "trello.com", "Visualize requests from intake through validation."],
    ["Monday.com", "monday.com", "Track milestones and highlight overdue deliverables."],
  ]},
  {label: "Process modelling", items: [
    ["Visio", "visio.cloud.microsoft", "Compare current and proposed workflows using swimlanes."],
    ["Lucidchart", "lucidchart.com", "Map handoffs between teams and systems."],
    ["draw.io", "draw.io", "Diagram system interactions and data flows for a specification."],
    ["Miro", "miro.com", "Run a workshop to group pain points and agree on priorities."],
    ["Bizagi", "bizagi.com", "Model BPMN events, decisions and exception paths."],
  ]},
  {label: "Wireframing & prototyping", items: [
    ["Figma", "figma.com", "Validate a proposed screen flow before development."],
    ["Axure RP", "axure.com", "Prototype conditional forms and validation rules."],
    ["Balsamiq", "balsamiq.com", "Sketch a low-fidelity screen during a requirements session."],
    ["Whimsical", "whimsical.com", "Connect wireframes to user journeys."],
  ]},
  {label: "Testing & technical analysis", items: [
    sql, bi,
    ["Postman", "postman.com", "Check API responses against documented business rules."],
    ["Swagger", "swagger.io", "Review request fields and response schemas with engineers."],
    ["TestRail", "testrail.com", "Plan user acceptance tests and record evidence for sign-off."],
    ["Zephyr", "smartbear.com", "Trace requirements to test cases and defects."],
  ]},
  {label: "Communication & research", items: [
    chat,
    ["Teams", "teams.microsoft.com", "Host requirements workshops and capture follow-up actions."],
    ["Slack", "slack.com", "Resolve open questions with delivery teams."],
    ["Zoom", "zoom.us", "Interview stakeholders and walk through prototypes."],
    ["Microsoft Forms", "forms.office.com", "Collect structured feedback from pilot users."],
    ["SurveyMonkey", "surveymonkey.com", "Compare satisfaction across stakeholder groups."],
  ]},
  {label: "Enterprise applications", items: [
    ["Salesforce", "salesforce.com", "Map lead stages and identify missing CRM fields."],
    ["Oracle", "oracle.com", "Document finance processes and reconcile transaction records."],
    ["SAP", "sap.com", "Trace purchase orders through receipt and invoicing."],
    ["Dynamics 365", "dynamics.microsoft.com", "Map customer service cases to resolution workflows."],
    ["ServiceNow", "servicenow.com", "Define incident routing rules and response targets."],
  ]},
];

export const data = [
  {label: "Spreadsheets & data preparation", items: [
    excel,
    ["Google Sheets", "sheets.google.com", "Share a live tracker with validation rules and lookup formulas."],
    ["Power Query", "powerquery.microsoft.com", "Build repeatable steps to clean and merge monthly files."],
    ["Power Pivot", "excel.cloud.microsoft", "Relate multiple tables and calculate measures in Excel."],
  ]},
  {label: "SQL & databases", items: [
    sql,
    ["MySQL", "mysql.com", "Aggregate transaction records by customer segment."],
    ["PostgreSQL", "postgresql.org", "Calculate rolling averages and rank cohorts with window functions."],
    ["SQL Server", "microsoft.com", "Build reporting views over operational tables."],
    ["MongoDB", "mongodb.com", "Aggregate nested event documents for a usage report."],
  ]},
  {label: "BI & visualization", items: [
    bi,
    ["Tableau", "tableau.com", "Build interactive dashboards to compare regions and product lines."],
    ["Looker Studio", "lookerstudio.google.com", "Combine marketing metrics into a shareable report."],
    ["Qlik Sense", "qlik.com", "Explore relationships between sales, inventory and demand."],
  ]},
  {label: "Programming & analytics", items: [
    ["Python", "python.org", "Automate cleaning and exploratory analysis across multiple datasets."],
    ["R", "r-project.org", "Test hypotheses and report confidence intervals."],
    ["Jupyter", "jupyter.org", "Combine code, charts and findings in a reproducible notebook."],
    ["VS Code", "code.visualstudio.com", "Debug Python scripts and organize SQL queries."],
    ["Anaconda", "anaconda.com", "Keep project-specific analysis libraries in separate environments."],
    chat,
  ]},
  {label: "Python libraries", items: [
    ["Pandas", "pandas.svg", "Clean missing values and aggregate rows by category."],
    ["NumPy", "numpy.org", "Calculate summary statistics across numeric arrays."],
    ["Matplotlib", "matplotlib.org", "Customize axes and annotations for a reporting chart."],
    ["Seaborn", "seaborn.pydata.org", "Compare distributions and inspect correlations."],
    ["Scikit-learn", "scikit-learn.org", "Evaluate a baseline prediction model on held-out data."],
  ]},
  {label: "Cloud & data warehouses", items: [
    ["BigQuery", "cloud.google.com", "Query large event tables to measure retention."],
    ["Snowflake", "snowflake.com", "Build shared reporting tables for multiple teams."],
    ["Redshift", "aws.amazon.com", "Summarize warehouse data for scheduled reports."],
    ["Azure Synapse", "azure.microsoft.com", "Join lake and warehouse data for analysis."],
    ["Databricks", "databricks.com", "Process large datasets with collaborative Spark notebooks."],
  ]},
  {label: "ETL & data pipelines", items: [
    ["Alteryx", "alteryx.com", "Blend spreadsheets and database extracts in a visual workflow."],
    ["Talend", "talend.com", "Validate and transform records before loading them."],
    ["Airflow", "airflow.apache.org", "Schedule pipeline tasks and monitor failed runs."],
    ["dbt", "getdbt.com", "Test and document SQL transformations in the warehouse."],
    ["Azure Data Factory", "azure.microsoft.com", "Schedule imports from source systems into a data lake."],
  ]},
];

export const generative = [
  {label: "General-purpose AI", items: [
    chat,
    ["Claude", "claude.ai", "Compare long specifications and flag conflicting requirements."],
    ["Gemini", "gemini.google.com", "Summarize research across documents and spreadsheets."],
    ["Perplexity", "perplexity.ai", "Find sources for a market brief and verify the claims."],
    ["Copilot", "microsoft.com", "Draft meeting summaries and reports in Microsoft 365."],
  ]},
  {label: "Data & analytics", items: [
    ["Power BI Copilot", "app.powerbi.com", "Draft report summaries and DAX calculations."],
    ["Tableau Pulse", "tableau.com", "Review metric changes and investigate likely drivers."],
    ["ThoughtSpot", "thoughtspot.com", "Ask questions about performance in everyday language."],
    ["DataRobot", "datarobot.com", "Compare predictive models for a forecasting task."],
    ["Julius AI", "julius.ai", "Explore spreadsheet data and draft charts from questions."],
  ]},
  {label: "Business analysis", items: [
    ["Notion AI", "notion.so", "Turn workshop notes into a requirements draft."],
    ["Miro AI", "miro.com", "Cluster workshop ideas by customer need."],
    ["Lucid AI", "lucidchart.com", "Draft a process diagram from a text description."],
    ["Figma AI", "figma.com", "Explore interface layouts for a proposed workflow."],
    ["Rovo", "atlassian.com", "Find related decisions across Jira and Confluence."],
  ]},
  {label: "Meetings & requirements", items: [
    ["Otter.ai", "otter.ai", "Review interview transcripts for recurring customer needs."],
    ["Fireflies.ai", "fireflies.ai", "Extract follow-up tasks from discovery calls."],
    ["Fathom", "fathom.video", "Share key moments from stakeholder interviews."],
    ["MeetGeek", "meetgeek.ai", "Summarize meeting decisions and unresolved questions."],
    ["Avoma", "avoma.com", "Identify objections raised in sales calls."],
  ]},
  {label: "Presentations & reporting", items: [
    ["Gamma", "gamma.app", "Turn findings into an executive presentation."],
    ["Canva AI", "canva.com", "Create visual summaries of project outcomes."],
    ["Beautiful.ai", "beautiful.ai", "Lay out a consistent monthly business review."],
    ["Napkin AI", "napkin.ai", "Convert written explanations into diagrams."],
    ["SlidesAI", "slidesai.io", "Draft presentation slides from a report."],
  ]},
  {label: "Research & documents", items: [
    ["NotebookLM", "notebooklm.google", "Compare findings across uploaded research sources."],
    ["Elicit", "elicit.com", "Extract study methods and results into an evidence table."],
    ["ChatPDF", "chatpdf.com", "Locate clauses in a lengthy PDF specification."],
    ["Humata AI", "humata.ai", "Query technical documents for implementation constraints."],
    ["Consensus", "consensus.app", "Review published evidence for a research question."],
  ]},
];

export const agentic = [
  {label: "Workflow automation", items: [
    ["n8n", "n8n.io", "Route new requests through an AI classifier and a human approval step."],
    ["Power Automate", "make.powerautomate.com", "Request approval when a document changes in SharePoint."],
    ["Zapier", "zapier.com", "Create a CRM task when a qualified lead submits a form."],
    ["Make", "make.com", "Branch a workflow by request type and notify the right team."],
  ]},
  {label: "RPA & low-code applications", items: [
    ["Power Apps", "powerapps.com", "Build an internal app for submitting and reviewing requests."],
    ["AppSheet", "appsheet.com", "Convert spreadsheet records into a mobile inspection app."],
    ["Automation Anywhere", "automationanywhere.com", "Automate repetitive data entry across business applications."],
    ["UiPath", "uipath.com", "Extract invoice fields and route exceptions for review."],
  ]},
  {label: "AI agents & LLM development", items: [
    ["Copilot Studio", "copilotstudio.microsoft.com", "Create a support agent grounded in company policies."],
    ["Dify", "dify.ai", "Build a document assistant with retrieval and model steps."],
    ["Flowise", "flowiseai.com", "Connect retrieval and generation in a visual workflow."],
    ["LangChain", "langchain.com", "Connect a language model to search and calculation tools."],
    ["LangGraph", "langchain.com", "Add state, retries and human review to an agent."],
    ["CrewAI", "crewai.com", "Assign research and review tasks to collaborating agents."],
    ["AutoGen", "microsoft.github.io", "Prototype an agent conversation for iterative problem solving."],
    ["LlamaIndex", "llamaindex.ai", "Index documents so agents can retrieve relevant passages."],
  ]},
  {label: "Models & APIs", items: [
    ["OpenAI API", "platform.openai.com", "Add structured extraction and tool calls to an application."],
    ["Gemini API", "gemini.google.com", "Analyze text and images in the same workflow."],
    ["Anthropic API", "anthropic.com", "Give a Claude assistant tools to complete multi-step tasks."],
    ["Hugging Face", "huggingface.co", "Compare open models for a classification workflow."],
    ["Ollama", "ollama.com", "Run a local model for an offline agent prototype."],
  ]},
];
