# FreightFlow Pro - Xano Backend

A XanoScript-based backend project for FreightFlow Pro, developed using the Xano no-code/low-code platform with AI-powered development tools.

## Project Structure

```
├── agents/          # AI agents definitions
├── apis/            # API endpoints
├── docs/            # Documentation and guidelines
├── functions/       # Reusable functions
├── mcp_servers/     # MCP (Model Context Protocol) servers
├── middlewares/     # API middlewares
├── static/          # Static frontend assets
├── tables/          # Database table definitions
├── tasks/           # Scheduled tasks
├── tools/           # AI agent tools
└── xano_instance/   # Xano instance configuration
```

## Development Workflow

1. **Tables** - Create database tables in `tables/` directory
2. **Functions** - Build reusable functions in `functions/`
3. **APIs** - Define API endpoints in `apis/`
4. **Tasks** - Set up scheduled tasks in `tasks/`
5. **Push Changes** - Sync with Xano using `push_all_changes_to_xano`

---

## Claude Code Plugin Marketplace

Claude Code supports a powerful plugin ecosystem for extending functionality. Below are the available plugins organized by category.

### Installation

Install plugins directly in Claude Code using:
```bash
/plugin install <plugin-name>
```

---

### Official Plugins

| Plugin | Description |
|--------|-------------|
| `agent-sdk-dev` | Agent SDK development tools |
| `pr-review-toolkit` | Pull request review utilities |
| `commit-commands` | Git commit automation |
| `feature-dev` | Feature development workflow |
| `security-guidance` | Security best practices |

---

### Code Quality & Testing (16 plugins)

| Plugin | Description |
|--------|-------------|
| `api-tester` | API endpoint testing |
| `bug-detective` | Bug detection and analysis |
| `code-review` | Automated code review |
| `code-review-assistant` | Interactive review helper |
| `code-reviewer` | Comprehensive code analysis |
| `database-performance-optimizer` | DB query optimization |
| `debug-session` | Interactive debugging |
| `debugger` | Debug workflow tools |
| `double-check` | Verification utilities |
| `optimize` | Performance optimization |
| `performance-benchmarker` | Benchmark testing |
| `refractor` | Code refactoring |
| `test-file` | Test file generation |
| `test-results-analyzer` | Test output analysis |
| `test-writer-fixer` | Test creation and fixes |
| `unit-test-generator` | Unit test automation |

---

### Git Workflow (14 plugins)

| Plugin | Description |
|--------|-------------|
| `analyze-issue` | GitHub issue analysis |
| `bug-fix` | Bug fix workflow |
| `commit` | Smart commit messages |
| `create-pr` | Pull request creation |
| `create-pull-request` | PR automation |
| `create-worktrees` | Git worktree management |
| `fix-github-issue` | Issue resolution |
| `fix-issue` | Issue fixing workflow |
| `fix-pr` | PR fixes |
| `github-issue-fix` | GitHub issue automation |
| `husky` | Git hooks integration |
| `pr-issue-resolve` | PR/issue resolution |
| `pr-review` | Pull request review |
| `update-branch-name` | Branch naming |

---

### Development & Engineering (15 plugins)

| Plugin | Description |
|--------|-------------|
| `ai-engineer` | AI development tools |
| `api-integration-specialist` | API integration |
| `backend-architect` | Backend design |
| `code-architect` | Architecture planning |
| `desktop-app-dev` | Desktop development |
| `enterprise-integrator-architect` | Enterprise integration |
| `flutter-mobile-app-dev` | Flutter development |
| `frontend-developer` | Frontend tools |
| `mobile-app-builder` | Mobile development |
| `project-curator` | Project management |
| `python-expert` | Python development |
| `rapid-prototyper` | Quick prototyping |
| `react-native-dev` | React Native tools |
| `vision-specialist` | Computer vision |
| `web-dev` | Web development |

---

### Workflow Orchestration (8 plugins)

| Plugin | Description |
|--------|-------------|
| `angelos-symbo` | Symbolic workflow |
| `ceo-quality-controller-agent` | Quality control |
| `claude-desktop-extension` | Desktop integration |
| `lyra` | Workflow automation |
| `model-context-protocol-mcp-expert` | MCP expertise |
| `problem-solver-specialist` | Problem solving |
| `studio-coach` | Development coaching |
| `ultrathink` | Deep thinking mode |

---

### DevOps & Automation (5 plugins)

| Plugin | Description |
|--------|-------------|
| `deployment-engineer` | Deployment automation |
| `devops-automator` | DevOps workflows |
| `infrastructure-maintainer` | Infrastructure management |
| `monitoring-observability-specialist` | Monitoring tools |
| `n8n-workflow-builder` | n8n integration |

---

### Documentation (8 plugins)

| Plugin | Description |
|--------|-------------|
| `analyze-codebase` | Codebase analysis |
| `changelog-generator` | Changelog automation |
| `codebase-documenter` | Documentation generation |
| `context7-docs-fetcher` | Documentation fetching |
| `documentation-generator` | Doc creation |
| `generate-api-docs` | API documentation |
| `openapi-expert` | OpenAPI/Swagger tools |
| `update-claudemd` | CLAUDE.md maintenance |

---

### Project Management (10 plugins)

| Plugin | Description |
|--------|-------------|
| `discuss` | Discussion facilitation |
| `explore` | Codebase exploration |
| `plan` | Implementation planning |
| `planning-prd-agent` | PRD planning |
| `prd-specialist` | Product requirements |
| `project-shipper` | Project delivery |
| `sprint-prioritizer` | Sprint planning |
| `studio-producer` | Production workflow |
| `tool-evaluator` | Tool assessment |
| `workflow-optimizer` | Workflow improvement |

---

### Security & Compliance (7 plugins)

| Plugin | Description |
|--------|-------------|
| `ai-ethics-governance-specialist` | AI ethics |
| `audit` | Security auditing |
| `compliance-automation-specialist` | Compliance automation |
| `data-privacy-engineer` | Privacy engineering |
| `enterprise-security-reviewer` | Security review |
| `legal-advisor` | Legal guidance |
| `legal-compliance-checker` | Compliance checking |

---

### Design & UX (8 plugins)

| Plugin | Description |
|--------|-------------|
| `brand-guardian` | Brand consistency |
| `joker` | Creative elements |
| `mobile-ux-optimizer` | Mobile UX |
| `onomastophes` | Naming conventions |
| `ui-designer` | UI design tools |
| `ux-researcher` | UX research |
| `visual-storyteller` | Visual narratives |
| `whimsy-injector` | Creative flair |

---

### Data & Analytics (5 plugins)

| Plugin | Description |
|--------|-------------|
| `analytics-reporter` | Analytics reporting |
| `data-scientist` | Data science tools |
| `experiment-tracker` | A/B testing |
| `feedback-synthesizer` | Feedback analysis |
| `trend-researcher` | Trend analysis |

---

### Business & Sales (8 plugins)

| Plugin | Description |
|--------|-------------|
| `b2b-project-shipper` | B2B delivery |
| `customer-success-manager` | Customer success |
| `enterprise-onboarding-specialist` | Onboarding |
| `finance-tracker` | Financial tracking |
| `pricing-packaging-specialist` | Pricing strategy |
| `product-sales-specialist` | Sales tools |
| `support-responder` | Support automation |
| `technical-sales-engineer` | Technical sales |

---

### Marketing & Growth (7 plugins)

| Plugin | Description |
|--------|-------------|
| `app-store-optimizer` | ASO tools |
| `content-creator` | Content generation |
| `growth-hacker` | Growth strategies |
| `instagram-curator` | Instagram tools |
| `reddit-community-builder` | Reddit engagement |
| `tiktok-strategist` | TikTok strategy |
| `twitter-engager` | Twitter/X tools |

---

## Popular MCP Servers

| Server | Description |
|--------|-------------|
| `github-mcp-server` | GitHub integration for repos, PRs, issues |
| `claude-context` | Semantic code search for entire codebase |
| `filesystem-mcp` | Local filesystem access |
| `brave-search` | Web search integration |
| `puppeteer-mcp` | Browser automation |
| `sqlite-mcp` | SQLite database access |

---

## Related Tools & Integrations

- **[XanoScript VS Code Extension](https://marketplace.visualstudio.com/items?itemName=xano.xanoscript)** - Syntax highlighting and validation for .xs files
- **[claude-code.nvim](https://github.com/anthropics/claude-code.nvim)** - Neovim integration
- **[Claude Squad](https://github.com/anthropics/claude-squad)** - Multi-agent terminal management
- **[Claude Flow](https://github.com/anthropics/claude-flow)** - Autonomous code orchestration

---

## Resources

- [Claude Code Plugins Documentation](https://claude.com/blog/claude-code-plugins)
- [Awesome Claude Code Plugins](https://github.com/ccplugins/awesome-claude-code-plugins)
- [MCP Server Installation Guide](https://www.anthropic.com/engineering/desktop-extensions)
- [Xano Documentation](https://docs.xano.com)
- [XanoScript VS Code Guide](https://docs.xano.com/xanoscript/vs-code)

---

## License

This project is proprietary. All rights reserved.
