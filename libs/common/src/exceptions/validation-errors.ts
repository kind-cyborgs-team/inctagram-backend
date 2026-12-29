import { ValidationError } from 'class-validator';

import { Extension } from './domain-exception';

/** class-validator кладёт текст на property, без этого gateway отдаёт field=global */
export function flattenValidationErrors(
  errors: ValidationError[],
): Extension[] {
  return errors.flatMap((error) => {
    const current = Object.values(error.constraints ?? {}).map(
      (message) => new Extension(message, error.property),
    );
    const nested = error.children?.length
      ? flattenValidationErrors(error.children)
      : [];

    return [...current, ...nested];
  });
}
