import { Request, Response, NextFunction } from 'express';
import { validationResult, ValidationChain } from 'express-validator';
import { ValidationError } from './errorHandler';

/**
 * Validation middleware
 * Checks validation results and returns error if validation fails
 */
export const validate = (validations: ValidationChain[]) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    // Run all validations
    await Promise.all(validations.map((validation) => validation.run(req)));

    // Check for errors
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      const errorDetails: Record<string, string> = {};

      errors.array().forEach((error: any) => {
        if (error.param) {
          errorDetails[error.param] = error.msg;
        }
      });

      console.error('[Validator] Validation failed:', JSON.stringify(errorDetails, null, 2));
      console.error('[Validator] Request body:', JSON.stringify(req.body, null, 2));
      
      throw new ValidationError('Validation failed', errorDetails);
    }

    next();
  };
};

/**
 * Sanitize request body by removing undefined/null values
 */
export const sanitizeBody = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body) {
    Object.keys(req.body).forEach((key) => {
      if (req.body[key] === undefined || req.body[key] === null) {
        delete req.body[key];
      }
    });
  }
  next();
};
