import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { exampleServices } from './example.service';

const createExample = catchAsync(async (req: Request, res: Response) => {
  const result = await exampleServices.createExample(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Example created successfully',
    data: result,
  });
});

const getAllExamples = catchAsync(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const { items, meta } = await exampleServices.getAllExamples(page, limit);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Examples retrieved successfully',
    meta,
    data: items,
  });
});

const getExampleById = catchAsync(async (req: Request, res: Response) => {
  const result = await exampleServices.getExampleById(String(req.params.id));
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Example retrieved successfully',
    data: result,
  });
});

const updateExample = catchAsync(async (req: Request, res: Response) => {
  const result = await exampleServices.updateExample(String(req.params.id), req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Example updated successfully',
    data: result,
  });
});

const deleteExample = catchAsync(async (req: Request, res: Response) => {
  await exampleServices.deleteExample(String(req.params.id));
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Example deleted successfully',
    data: null,
  });
});

export const exampleControllers = {
  createExample,
  getAllExamples,
  getExampleById,
  updateExample,
  deleteExample,
};
