# Practice Area Templates Documentation

## Overview

CaseBrief AI uses practice area templates to customize workflows, checklists, and outputs for different types of legal cases. Each template pre-configures issue lists, missing document checklists, and export format sections tailored to specific practice areas.

## Available Templates

### 1. Family Law
**Icon**: Users  
**Color**: Pink  
**Use Cases**: Divorce, custody, support, domestic relations

**Default Issues** (6):
- Child Custody & Visitation (High priority)
- Child Support (High priority)
- Spousal Support/Alimony (High priority)
- Property Division (High priority)
- Domestic Violence (High priority)
- Move-Away/Relocation (Medium priority)

**Missing Document Checklist** (7 items):
- Income & Expense Declaration
- Tax Returns (3 years)
- Bank Statements (6 months)
- Property Appraisal
- Children's School Records
- Children's Medical Records
- Restraining Order (if applicable)

**Export Sections**:
1. Executive Summary (Required)
2. Procedural History (Required)
3. Custody & Visitation Analysis
4. Support Calculation
5. Property & Debt Schedule
6. Source Index (Required)

**AI Summary Prompt Additions**:
Focus on custody factors (best interest of child), support calculations (income/expenses), property characterization (community vs. separate), and any domestic violence concerns.

---

### 2. Personal Injury
**Icon**: HeartPulse  
**Color**: Red  
**Use Cases**: Auto accidents, slip & fall, medical malpractice

**Default Issues** (6):
- Liability & Fault (High priority)
- Medical Damages (High priority)
- Lost Wages & Earning Capacity (High priority)
- Pain & Suffering (High priority)
- Comparative Fault (Medium priority)
- Statute of Limitations (High priority)

**Missing Document Checklist** (8 items):
- Complete Medical Records
- Medical Bills & Invoices
- Police/Accident Report
- Witness Statements
- Photos of Accident Scene
- Photos of Injuries
- Wage Loss Documentation
- Insurance Policy

**Export Sections**:
1. Executive Summary (Required)
2. Incident Overview (Required)
3. Liability Analysis (Required)
4. Medical Treatment Summary (Required)
5. Damages Calculation (Required)
6. Source Index (Required)

**AI Summary Prompt Additions**:
Emphasize liability factors, causation of injuries, medical treatment timeline, economic damages (medical bills, lost wages), and non-economic damages (pain and suffering). Note any comparative fault issues.

---

### 3. Employment Law
**Icon**: Briefcase  
**Color**: Blue  
**Use Cases**: Wrongful termination, discrimination, harassment, wage claims

**Default Issues** (6):
- Wrongful Termination (High priority)
- Discrimination (High priority)
- Harassment (High priority)
- Retaliation (High priority)
- Wage & Hour Violations (High priority)
- FMLA/ADA Violations (Medium priority)

**Missing Document Checklist** (8 items):
- Employment Contract/Offer Letter
- Complete Personnel File
- Termination Letter
- Pay Stubs (all employment)
- Relevant Emails/Texts
- Employee Handbook/Policies
- EEOC Charge & Right to Sue Letter
- Medical Documentation (if applicable)

**Export Sections**:
1. Executive Summary (Required)
2. Employment History (Required)
3. Claims Analysis (Required)
4. Evidence Summary (Required)
5. Damages Calculation (Required)
6. Source Index (Required)

**AI Summary Prompt Additions**:
Focus on protected class status, adverse employment action, causal connection, comparable treatment of others, and damages (back pay, front pay, emotional distress). Identify direct and circumstantial evidence of discrimination or retaliation.

---

### 4. Criminal Defense
**Icon**: Scale  
**Color**: Purple  
**Use Cases**: Felony, misdemeanor, DUI, criminal matters

**Default Issues** (6):
- Charges & Elements (High priority)
- Search & Seizure Issues (High priority)
- Miranda Warnings (High priority)
- Probable Cause (High priority)
- Witness Credibility (Medium priority)
- Sentencing Issues (Medium priority)

**Missing Document Checklist** (8 items):
- Charging Documents
- Police Reports
- Prosecution Discovery
- Body Camera/Dash Cam Footage
- Forensic/Lab Reports
- 911 Call/Dispatch Records
- Witness Statements
- Defendant's Criminal History

**Export Sections**:
1. Executive Summary (Required)
2. Procedural Posture (Required)
3. Facts & Timeline (Required)
4. Legal Issues & Motions (Required)
5. Defense Strategy
6. Source Index (Required)

**AI Summary Prompt Additions**:
Identify constitutional issues (Fourth, Fifth, Sixth Amendment), evidentiary problems, witness credibility issues, and potential defenses. Note any Brady/Giglio material and sentencing factors.

---

### 5. Civil Litigation
**Icon**: Gavel  
**Color**: Orange  
**Use Cases**: Contract disputes, business litigation, general civil matters

**Default Issues** (6):
- Breach of Contract (High priority)
- Fraud/Misrepresentation (High priority)
- Negligence (High priority)
- Damages (High priority)
- Jurisdiction & Venue (Medium priority)
- Statute of Limitations (High priority)

**Missing Document Checklist** (7 items):
- Complaint/Answer
- Contract/Agreement
- Relevant Correspondence
- Financial Documents
- Invoices & Payment Records
- Expert Reports
- Discovery Responses

**Export Sections**:
1. Executive Summary (Required)
2. Procedural History (Required)
3. Factual Background (Required)
4. Legal Analysis (Required)
5. Damages Analysis (Required)
6. Source Index (Required)

**AI Summary Prompt Additions**:
Analyze contract formation, performance, breach, and damages. Identify affirmative defenses, counterclaims, and third-party liability. Calculate economic damages with precision.

---

### 6. Estate Planning
**Icon**: Landmark  
**Color**: Green  
**Use Cases**: Wills, trusts, probate, estate administration

**Default Issues** (6):
- Will Validity (High priority)
- Trust Administration (High priority)
- Asset Valuation (High priority)
- Beneficiary Disputes (Medium priority)
- Estate Tax Issues (Medium priority)
- Conservatorship/Guardianship (Medium priority)

**Missing Document Checklist** (8 items):
- Will/Codicils
- Trust Documents
- Death Certificate
- Asset Inventory
- Property Appraisals
- Bank/Investment Statements
- Tax Returns (3 years)
- Beneficiary Designations

**Export Sections**:
1. Executive Summary (Required)
2. Estate Overview (Required)
3. Asset & Debt Schedule (Required)
4. Distribution Plan (Required)
5. Tax Analysis
6. Source Index (Required)

**AI Summary Prompt Additions**:
Focus on testamentary intent, asset characterization (probate vs. non-probate), beneficiary identification, tax implications, and fiduciary duties. Note any will contests or trust disputes.

---

## Data Structure

### Template Interface
```typescript
interface PracticeAreaTemplate {
  id: PracticeAreaType;
  name: string;
  icon: string;                    // Lucide icon name
  description: string;
  color: string;                   // Tailwind color class
  defaultIssues: IssueItem[];
  defaultMissingDocs: MissingDocItem[];
  exportSections: ExportSection[];
  summaryPromptAdditions?: string; // AI context for summary generation
}
```

### Issue Item
```typescript
interface IssueItem {
  id: string;
  label: string;
  description: string;
  priority: "High" | "Medium" | "Low";
}
```

### Missing Document Item
```typescript
interface MissingDocItem {
  id: string;
  label: string;
  reason: string;               // Why this document is needed
  category: string;             // Document category
  priority: "High" | "Medium" | "Low";
}
```

### Export Section
```typescript
interface ExportSection {
  id: string;
  title: string;
  order: number;
  required: boolean;
  description: string;
}
```

## Usage in Application

### Creating a New Matter

1. User clicks "New Matter" button on Dashboard or Matters List
2. NewMatterDialog opens with template selector
3. User selects practice area from dropdown
4. Dialog shows preview: "This template includes X default issues and Y checklist items"
5. User enters case title, client name, opposing party (optional)
6. On submit, matter is created with:
   - Selected `practiceArea` enum value
   - Matching `templateId` for reference
   - Default issues auto-populated
   - Missing documents checklist initialized

### Template Selector UI

The template selector uses a custom Select component with rich display:
- **Icon**: Practice area icon (colored)
- **Name**: Full practice area name
- **Description**: Brief use case description
- **Preview**: Shows count of issues and checklist items

Example:
```
👥 Family Law
   Divorce, custody, support, and domestic relations matters
   This template includes 6 default issues and 7 checklist items.
```

### Accessing Template Data

**React Hook**:
```typescript
import { usePracticeTemplates } from "@/hooks/use-practice-templates";

function MyComponent() {
  const { templates, allTemplates, getTemplate, getDisplayName } = usePracticeTemplates();
  
  // Get specific template
  const familyLaw = getTemplate("family_law");
  
  // Get all templates as array
  const templateList = allTemplates;
  
  // Get display name
  const displayName = getDisplayName("personal_injury"); // "Personal Injury"
  
  return <div>...</div>;
}
```

**By ID**:
```typescript
import { useTemplateById } from "@/hooks/use-practice-templates";

function MatterDetail({ matterId }) {
  const matter = useMatter(matterId);
  const template = useTemplateById(matter.practiceArea);
  
  return (
    <div>
      <h1>{template.name}</h1>
      <ul>
        {template.defaultIssues.map(issue => (
          <li key={issue.id}>{issue.label}</li>
        ))}
      </ul>
    </div>
  );
}
```

## Integration with Document Processing

When a matter is created with a specific template, the AI summary generation can use the `summaryPromptAdditions` field to provide context-specific instructions:

```typescript
const matter = await getMatter(matterId);
const template = getTemplateById(matter.practiceArea);

const prompt = `
Analyze the following legal documents and generate an executive summary.

Practice Area: ${template.name}
Additional Context: ${template.summaryPromptAdditions}

Documents: ...
`;
```

This ensures that AI-generated summaries focus on the most relevant issues for each practice area.

## Database Schema

### Matter Table
```typescript
{
  id: varchar("id").primaryKey(),
  practiceArea: practiceAreaEnum("practice_area").notNull(),
  templateId: text("template_id").notNull(), // References template.id
  // ... other fields
}
```

### Practice Area Enum
```typescript
export const practiceAreaEnum = pgEnum("practice_area", [
  "family_law",
  "personal_injury", 
  "employment_law",
  "criminal_defense",
  "civil_litigation",
  "estate_planning"
]);
```

## Customization

### Adding a New Template

1. **Update Enum** in `shared/schema.ts`:
```typescript
export const practiceAreaEnum = pgEnum("practice_area", [
  // ... existing values
  "new_practice_area"
]);
```

2. **Define Template** in `shared/practice-area-templates.ts`:
```typescript
export const PRACTICE_AREA_TEMPLATES: Record<PracticeAreaType, PracticeAreaTemplate> = {
  // ... existing templates
  new_practice_area: {
    id: "new_practice_area",
    name: "New Practice Area",
    icon: "IconName",
    description: "Description here",
    color: "text-color-500",
    defaultIssues: [...],
    defaultMissingDocs: [...],
    exportSections: [...],
    summaryPromptAdditions: "...",
  },
};
```

3. **Update Icon Map** in `NewMatterDialog.tsx`:
```typescript
const iconMap = {
  // ... existing icons
  IconName: IconName,
};
```

4. **Push Schema**:
```bash
npm run db:push
```

### Modifying Existing Templates

Edit the template definition in `shared/practice-area-templates.ts`. Changes take effect immediately for new matters. Existing matters retain their original template configuration.

## File Locations

- **Template Definitions**: `shared/practice-area-templates.ts`
- **Schema**: `shared/schema.ts` (enum definition)
- **Hooks**: `client/src/hooks/use-practice-templates.ts`
- **Dialog Component**: `client/src/components/matters/NewMatterDialog.tsx`
- **Pages Using Dialog**: 
  - `client/src/pages/Dashboard.tsx`
  - `client/src/pages/MattersList.tsx`

## Best Practices

1. **Template Selection**: Always select the most specific template for the matter type
2. **Default Issues**: Review and modify auto-populated issues for each case
3. **Checklist**: Use missing documents checklist to ensure complete discovery
4. **Export Sections**: Customize which sections to include based on filing requirements
5. **AI Context**: The `summaryPromptAdditions` field guides AI to focus on relevant legal issues

## Future Enhancements

Planned features for template system:
- [ ] Custom templates per organization
- [ ] Template cloning and editing
- [ ] Issue/checklist item templates
- [ ] Practice area-specific AI prompts
- [ ] Export format customization
- [ ] Template usage analytics
- [ ] Template versioning
