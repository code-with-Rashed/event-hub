import z from "zod";

// validate function that takes a Zod schema and a payload, and returns an object indicating whether the validation was successful, parsed data and any errors encountered during validation.
const validate = (
  schema: z.ZodType,
  payload: z.infer<typeof schema>,
): { success: boolean; data: z.infer<typeof schema>; errors: object } => {
  const parsedData = schema.safeParse(payload);

  const errors = [];

  if (!parsedData.success) {
    const zodErrors = z.flattenError(parsedData.error);
    for (const [key, value] of Object.entries(zodErrors.fieldErrors) as [
      string,
      string[],
    ][]) {
      errors.push({ field: key, message: value[0] });
    }

    if (zodErrors.formErrors.length > 0) {
      zodErrors.formErrors.forEach((message) => errors.push({ message }));
    }
  }

  return { success: parsedData.success, data: parsedData.data, errors };
};

export default validate;
