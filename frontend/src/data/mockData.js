/**
 * Realistic Sample Data for Initial UI Preview
 *
 * NOTE: This is clearly isolated sample/demo data intended only for UI preview
 * and design verification when no backend documents have been uploaded yet.
 * It is NEVER silently substituted for live API responses.
 */

export const MOCK_STATISTICS = {
  total: 24,
  completed: 18,
  processing: 4,
  failed: 2,
};

export const MOCK_DOCUMENTS = [
  {
    documentId: 'mock-doc-inv-101',
    fileName: 'Acme_Q4_Vendor_Invoice_INV-101.pdf',
    fileType: 'pdf',
    fileSize: 1048576, // 1 MB
    documentCategory: 'invoice',
    classificationConfidence: 0.99,
    classificationReason: 'The document contains standard invoice headers, line items, VAT registration, payment terms, and billing totals.',
    processingStatus: 'completed',
    errorMessage: null,
    uploadedAt: '2026-12-07T11:20:00.000Z',
    processedAt: '2026-12-07T11:20:03.450Z',
    aiOutput: {
      summary: 'Invoice INV-101 issued by Acme Cloud Services to Global Logistics Ltd for quarterly enterprise cloud infrastructure and support services totaling $15,000.00.',
      outputType: 'structured',
      structuredData: {
        invoice_number: 'INV-101',
        issue_date: '2026-12-01',
        due_date: '2026-12-31',
        vendor: {
          name: 'Acme Cloud Services Inc.',
          tax_id: 'US-987654321',
          address: '450 Innovation Way, Suite 800, San Francisco, CA',
        },
        client: {
          name: 'Global Logistics Ltd',
          contact_email: 'billing@globallogistics.example.com',
        },
        currency: 'USD',
        subtotal: 13800.00,
        tax_amount: 1200.00,
        total_amount: 15000.00,
        payment_terms: 'Net 30',
        line_items: [
          { description: 'Cloud Engine Compute Cluster (Oct-Dec)', quantity: 3, unit_price: 3200.00, amount: 9600.00 },
          { description: 'High-Throughput Storage Volume (50TB)', quantity: 1, unit_price: 2400.00, amount: 2400.00 },
          { description: 'Premium 24/7 Enterprise Technical Support', quantity: 1, unit_price: 1800.00, amount: 1800.00 },
        ],
      },
      markdownContent: null,
    },
  },
  {
    documentId: 'mock-doc-res-202',
    fileName: 'Sarah_Chen_Senior_AI_Engineer_Resume.docx',
    fileType: 'docx',
    fileSize: 524288, // 512 KB
    documentCategory: 'resume',
    classificationConfidence: 0.98,
    classificationReason: 'Document features professional candidate history, technical skill breakdown, education credentials, and career achievements.',
    processingStatus: 'completed',
    errorMessage: null,
    uploadedAt: '2026-12-07T10:15:00.000Z',
    processedAt: '2026-12-07T10:15:04.120Z',
    aiOutput: {
      summary: 'Experienced Senior AI/ML Engineer with 8+ years specializing in distributed model serving, Gemini LLM integrations, and document intelligence pipelines.',
      outputType: 'structured',
      structuredData: {
        candidate_name: 'Sarah Chen',
        email: 'sarah.chen.dev@example.com',
        phone: '+1 (415) 555-0192',
        location: 'Seattle, WA',
        current_title: 'Staff Machine Learning Engineer',
        years_of_experience: 8.5,
        education: [
          { degree: 'M.S. Computer Science (AI Track)', institution: 'University of Washington', year: 2018 },
          { degree: 'B.S. Software Engineering', institution: 'UC Berkeley', year: 2016 },
        ],
        primary_skills: ['Python', 'FastAPI', 'PyTorch', 'Gemini API', 'Vector Search', 'Cloudflare R2', 'Docker'],
        languages: ['English (Fluent)', 'Mandarin (Native)'],
      },
      markdownContent: null,
    },
  },
  {
    documentId: 'mock-doc-ctr-303',
    fileName: 'Master_Services_Agreement_NDA_2026.pdf',
    fileType: 'pdf',
    fileSize: 2097152, // 2 MB
    documentCategory: 'contract',
    classificationConfidence: 0.96,
    classificationReason: 'Identified standard legal clauses including Recitals, Confidentiality, Indemnification, Governing Law, and execution signatures.',
    processingStatus: 'completed',
    errorMessage: null,
    uploadedAt: '2026-12-07T09:00:00.000Z',
    processedAt: '2026-12-07T09:00:05.800Z',
    aiOutput: {
      summary: 'Bilateral Master Services Agreement and Mutual Non-Disclosure between Apex Technologies and Horizon Media governing proprietary IP and consulting milestones.',
      outputType: 'structured',
      structuredData: {
        contract_title: 'Master Consulting & Non-Disclosure Agreement',
        effective_date: '2026-01-01',
        expiration_date: '2027-12-31',
        governing_law: 'State of Delaware, USA',
        parties: [
          { role: 'Disclosing Party / Provider', name: 'Apex Technologies LLC' },
          { role: 'Receiving Party / Client', name: 'Horizon Media Group' },
        ],
        liability_cap: '$250,000 USD',
        termination_notice_days: 30,
        confidentiality_period_years: 5,
      },
      markdownContent: null,
    },
  },
  {
    documentId: 'mock-doc-fin-404',
    fileName: 'FY2026_Q3_Financial_Statement.xlsx',
    fileType: 'xlsx',
    fileSize: 3145728, // 3 MB
    documentCategory: 'financial_report',
    classificationConfidence: 0.94,
    classificationReason: 'Tabular balance sheet, profit and loss metrics, EBITDA summaries, and quarterly revenue allocations.',
    processingStatus: 'completed',
    errorMessage: null,
    uploadedAt: '2026-12-06T18:45:00.000Z',
    processedAt: '2026-12-06T18:45:06.100Z',
    aiOutput: {
      summary: 'Q3 Financial Performance report highlighting 22.4% year-over-year revenue expansion, improved operating margins, and healthy cash reserves of $4.8M.',
      outputType: 'structured',
      structuredData: {
        reporting_period: 'Q3 FY2026 (July - September)',
        gross_revenue: 12450000,
        net_income: 2840000,
        ebitda: 3620000,
        operating_margin: '22.8%',
        currency: 'USD',
        key_metrics: [
          { metric: 'Annual Recurring Revenue (ARR)', value: '$48.2M', change: '+24% YoY' },
          { metric: 'Net Revenue Retention', value: '118%', change: '+3% YoY' },
          { metric: 'Customer Acquisition Cost (CAC)', value: '$4,200', change: '-12% QoQ' },
        ],
      },
      markdownContent: null,
    },
  },
  {
    documentId: 'mock-doc-oth-505',
    fileName: 'Company_AI_Usage_Policy_Handbook.txt',
    fileType: 'txt',
    fileSize: 45056, // 44 KB
    documentCategory: 'other',
    classificationConfidence: 0.91,
    classificationReason: 'Unstructured internal policy guidelines and compliance recommendations not fitting standard financial or transactional documents.',
    processingStatus: 'completed',
    errorMessage: null,
    uploadedAt: '2026-12-06T14:10:00.000Z',
    processedAt: '2026-12-06T14:10:02.900Z',
    aiOutput: {
      summary: 'Comprehensive internal policy guidelines on responsible AI usage, data sanitization, client privacy boundaries, and model approval gates.',
      outputType: 'markdown',
      structuredData: null,
      markdownContent: `# Corporate Generative AI & Data Governance Guidelines

## Executive Overview
This document establishes mandatory organizational practices for personnel and automated pipelines leveraging Large Language Models (LLMs) such as Google Gemini across production workloads.

---

## 1. Core Principles
* **Data Minimization:** No personally identifiable information (PII) or unencrypted financial account numbers shall be fed into external model contexts without prior anonymization.
* **Storage Retention:** All raw uploaded artifacts must be routed to designated Cloudflare R2 bucket namespaces with immutable versioning.
* **Auditability:** Every document classification and extraction event must maintain timestamped records in MongoDB containing model confidence and reasoning metadata.

---

## 2. Permitted Classification Types
| Document Category | Extraction Mode | Storage Strategy |
| :--- | :--- | :--- |
| **Invoice** | Structured JSON | Key-value normalization |
| **Resume** | Structured JSON | Candidate profile indexing |
| **Contract** | Structured JSON | Legal risk mapping |
| **Financial Report** | Structured JSON | Financial KPI aggregation |
| **Other / General** | Markdown Summary | Full-text semantic search |

---

## 3. Human-in-the-Loop Thresholds
> [!IMPORTANT]
> If model classification confidence is recorded below **0.80**, the system automatically flags the record for manual validation before committing to downstream ERP workflows.

### Summary Checklist
- [x] Cloudflare R2 bucket access keys rotated bi-monthly
- [x] Gemini API calls routed via verified backend gateway
- [x] Error handling displays sanitized user-friendly notifications`,
    },
  },
  {
    documentId: 'mock-doc-prc-606',
    fileName: 'Pending_Audit_Report_2026.pdf',
    fileType: 'pdf',
    fileSize: 4194304, // 4 MB
    documentCategory: 'financial_report',
    classificationConfidence: null,
    classificationReason: null,
    processingStatus: 'processing',
    errorMessage: null,
    uploadedAt: '2026-12-07T12:00:00.000Z',
    processedAt: null,
    aiOutput: null,
  },
  {
    documentId: 'mock-doc-fld-707',
    fileName: 'Corrupted_Encrypted_Archive.pdf',
    fileType: 'pdf',
    fileSize: 1048576, // 1 MB
    documentCategory: 'other',
    classificationConfidence: null,
    classificationReason: null,
    processingStatus: 'failed',
    errorMessage: 'Document contains no extractable text or is password protected.',
    uploadedAt: '2026-12-07T08:30:00.000Z',
    processedAt: '2026-12-07T08:30:04.000Z',
    aiOutput: null,
  },
];
