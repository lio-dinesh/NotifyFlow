import { prisma } from '../config/prisma.js';
import { NotFoundError, ValidationError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';

export interface RenderedTemplate {
  subject: string;
  html: string;
  text?: string;
  templateId: string;
  slug: string;
}

export class TemplateService {
  /**
   * Interpolate Handlebars-style template variables {{ varName }}
   */
  public renderString(templateStr: string, variables: Record<string, any> = {}): string {
    if (!templateStr) return '';
    return templateStr.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (match, varName) => {
      const val = variables[varName];
      return val !== undefined && val !== null ? String(val) : '';
    });
  }

  /**
   * Get template by ID or Slug and render with variables
   */
  public async renderTemplate(
    templateIdentifier: string,
    variables: Record<string, any> = {},
    overrideSubject?: string
  ): Promise<RenderedTemplate> {
    const template = await prisma.emailTemplate.findFirst({
      where: {
        OR: [{ id: templateIdentifier }, { slug: templateIdentifier }],
        isActive: true,
      },
    });

    if (!template) {
      throw new NotFoundError(`Email Template '${templateIdentifier}' not found or inactive`);
    }

    // Validate required variables if template defines them
    if (template.variables && template.variables.length > 0) {
      const missingVars = template.variables.filter((v) => variables[v] === undefined || variables[v] === null);
      if (missingVars.length > 0) {
        logger.warn({ template: template.slug, missingVars }, '[TemplateService] Missing required variables for template rendering');
      }
    }

    const finalSubject = overrideSubject
      ? this.renderString(overrideSubject, variables)
      : this.renderString(template.subject, variables);

    const renderedHtml = this.renderString(template.htmlTemplate, variables);
    const renderedText = template.textTemplate ? this.renderString(template.textTemplate, variables) : undefined;

    return {
      templateId: template.id,
      slug: template.slug,
      subject: finalSubject,
      html: renderedHtml,
      text: renderedText,
    };
  }
}

export const templateService = new TemplateService();
