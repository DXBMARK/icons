// DXBMARK Core Collection v0.1 (36 icons). Outline = upstream Tabler artwork (unmodified).
// Duotone = the same Tabler geometry, recoloured: navy structure, orange accent paths, optional 16% orange fill.
// a = accent path indices (secondary colour), f = tint-fill path indices, in Tabler node order. Chosen by hand in the
// 10 Dec 2026 design pass (see docs/design-guidelines.md). Omitted = the duotone role engine result for that Tabler icon.
export const CORE = [
  // Software Engineering
  { name: 'SoftwareDevelopment', label: 'Software Development', category: 'Software Engineering', tabler: 'code', a: [2], f: [] },
  { name: 'WebApplications', label: 'Web Applications', category: 'Software Engineering', tabler: 'app-window', a: [1, 2], f: [0] },
  { name: 'SaasPlatforms', label: 'SaaS Platforms', category: 'Software Engineering', tabler: 'cloud-data-connection', a: [2], f: [0] },
  { name: 'MobileApplications', label: 'Mobile Applications', category: 'Software Engineering', tabler: 'device-mobile-code', a: [1, 2], f: [] },
  { name: 'BusinessWebsites', label: 'Business Websites', category: 'Software Engineering', tabler: 'world', a: [3, 4], f: [0] },
  { name: 'ContentManagement', label: 'Content Management Systems', category: 'Software Engineering', tabler: 'file-pencil', a: [2], f: [1] },
  // AI and Automation
  { name: 'ArtificialIntelligence', label: 'Artificial Intelligence', category: 'AI and Automation', tabler: 'brain', a: [2, 4], f: [] },
  { name: 'AiAgents', label: 'AI Agents', category: 'AI and Automation', tabler: 'ai-agents', a: [3, 4, 5, 6, 7, 8], f: [] },
  { name: 'McpIntegrations', label: 'MCP Integrations', category: 'AI and Automation', tabler: 'plug-connected', a: [4, 5], f: [] },
  { name: 'ApiDevelopment', label: 'API Development', category: 'AI and Automation', tabler: 'api', a: [2], f: [] },
  { name: 'BusinessAutomation', label: 'Business Automation', category: 'AI and Automation', tabler: 'automation', a: [2], f: [] },
  { name: 'WorkflowManagement', label: 'Workflow Management', category: 'AI and Automation', tabler: 'git-merge', a: [2], f: [] },
  // Cloud and Infrastructure
  { name: 'CloudInfrastructure', label: 'Cloud Infrastructure', category: 'Cloud and Infrastructure', tabler: 'cloud-computing', a: [1, 2, 3], f: [0] },
  { name: 'WebHosting', label: 'Web Hosting', category: 'Cloud and Infrastructure', tabler: 'world-upload', a: [5], f: [] },
  { name: 'ManagedHosting', label: 'Managed Hosting', category: 'Cloud and Infrastructure', tabler: 'server-cog', a: [2, 3, 4, 5, 6, 7, 8], f: [0] },
  { name: 'Networking', label: 'Networking', category: 'Cloud and Infrastructure', tabler: 'network', a: [6, 7], f: [0] },
  { name: 'Containers', label: 'Containers', category: 'Cloud and Infrastructure', tabler: 'container', a: [5], f: [5] },
  { name: 'Databases', label: 'Databases', category: 'Cloud and Infrastructure', tabler: 'database', a: [0], f: [0] },
  // Business Systems
  { name: 'Erp', label: 'ERP', category: 'Business Systems', tabler: 'building-factory-2', a: [3, 4], f: [] },
  { name: 'Crm', label: 'CRM', category: 'Business Systems', tabler: 'address-book', a: [1, 2], f: [0] },
  { name: 'CustomerPortals', label: 'Customer Portals', category: 'Business Systems', tabler: 'id-badge-2', a: [0], f: [1] },
  { name: 'Dashboards', label: 'Dashboards', category: 'Business Systems', tabler: 'layout-dashboard', a: [0], f: [0] },
  { name: 'Ecommerce', label: 'eCommerce', category: 'Business Systems', tabler: 'shopping-cart', a: [0, 1], f: [] },
  { name: 'BusinessAnalytics', label: 'Business Analytics', category: 'Business Systems', tabler: 'chart-histogram', a: [5], f: [] },
  // Security and Operations
  { name: 'Cybersecurity', label: 'Cybersecurity', category: 'Security and Operations', tabler: 'shield-lock', a: [1, 2], f: [0] },
  { name: 'Monitoring', label: 'Monitoring', category: 'Security and Operations', tabler: 'device-desktop-analytics', a: [4, 5, 6, 7], f: [0] },
  { name: 'Backup', label: 'Backup', category: 'Security and Operations', tabler: 'database-export', a: [4, 5], f: [0] },
  { name: 'DisasterRecovery', label: 'Disaster Recovery', category: 'Security and Operations', tabler: 'restore', a: [1, 2], f: [] },
  { name: 'DevOps', label: 'DevOps', category: 'Security and Operations', tabler: 'git-branch', a: [2, 5], f: [] },
  { name: 'Maintenance', label: 'Maintenance', category: 'Security and Operations', tabler: 'tools', a: [2, 3, 4, 5], f: [] },
  // Professional Services
  { name: 'TechnicalConsulting', label: 'Technical Consulting', category: 'Professional Services', tabler: 'bulb', a: [0], f: [1] },
  { name: 'SystemArchitecture', label: 'System Architecture', category: 'Professional Services', tabler: 'sitemap', a: [2], f: [2] },
  { name: 'SystemIntegration', label: 'System Integration', category: 'Professional Services', tabler: 'arrows-join-2', a: [2], f: [] },
  { name: 'TechnicalSupport', label: 'Technical Support', category: 'Professional Services', tabler: 'headset', a: [1], f: [2, 3] },
  { name: 'Documentation', label: 'Documentation', category: 'Professional Services', tabler: 'book-2', a: [2], f: [0] },
  { name: 'ProjectManagement', label: 'Project Management', category: 'Professional Services', tabler: 'subtask', a: [3, 4], f: [] },
];
