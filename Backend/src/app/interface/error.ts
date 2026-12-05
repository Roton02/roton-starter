export type TErrorDetails = {
  issues: {
    path: string;
    message: string;
  }[];
};

export type TGenericErrorResponse = {
  statusCode: number;
  message: string;
  errorDetails: TErrorDetails;
};
