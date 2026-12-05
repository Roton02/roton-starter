import prisma from '../../utils/prisma';

// Only fields that the validation schema allows reach this layer (see example.validation.ts).
export type CreateExampleInput = { name: string };
export type UpdateExampleInput = Partial<CreateExampleInput>;

const createExample = async (data: CreateExampleInput) => {
  return prisma.example.create({ data });
};

const getAllExamples = async (page: number, limit: number) => {
  const skip = (page - 1) * limit;
  const [items, total] = await prisma.$transaction([
    prisma.example.findMany({ skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.example.count(),
  ]);
  return {
    items,
    meta: { page, limit, total, totalPage: Math.ceil(total / limit) },
  };
};

const getExampleById = async (id: string) => {
  return prisma.example.findUniqueOrThrow({ where: { id } });
};

const updateExample = async (id: string, data: UpdateExampleInput) => {
  return prisma.example.update({ where: { id }, data });
};

const deleteExample = async (id: string) => {
  return prisma.example.delete({ where: { id } });
};

export const exampleServices = {
  createExample,
  getAllExamples,
  getExampleById,
  updateExample,
  deleteExample,
};
