import { prisma } from "../prismaClient";
import { HttpException } from "../utils/httpException";
const BATCH_SIZE = 10;

export const registerStudentsService = async (
    teacherEmail: string, 
    studentEmails: Array<string>
) => {
    const teacher = await prisma.teacher.findUnique({
        where: { email: teacherEmail }
    });

    if (!teacher) {
        throw new HttpException(404, "Teacher Not Found");
    }

    const students = await prisma.student.findMany({
        where: {
            email: {
                in: studentEmails 
            }
        }
    });

    if (students.length !== studentEmails.length) {
        throw new HttpException(404, "Some Student Not Found") // TODO: fix this?
    }

    // upsert
    await Promise.all(
        students.map((student) => 
            prisma.registration.upsert({
                where: {
                    teacherId_studentId: {
                        teacherId: teacher.id,
                        studentId: student.id,
                    }
                }, 
                update: {},
                create: {
                    teacherId: teacher.id,
                    studentId: student.id
                }
            })
        )
    ); // running too many queries at once can overwhelm the connection pool of mysql thru prisma (5-10 connections) -> use batching or sequential

    // for (let i = 0; i < students.length; i += BATCH_SIZE) {
    //     const batch = students.slice(i, i + BATCH_SIZE);

    //     await Promise.all(
    //         batch.map((student) =>
    //         prisma.registration.upsert({
    //             where: {
    //             teacherId_studentId: {
    //                 teacherId: teacher.id,
    //                 studentId: student.id
    //             }
    //             },
    //             update: {},
    //             create: {
    //             teacherId: teacher.id,
    //             studentId: student.id
    //             }
    //         })
    //         )
    //     );
    // }

    // transaction: parallel execution + atomic safety (if 1 query fails -> everythin rolls back, no partial state)
    // await prisma.$transaction(
    //     students.map((student) =>
    //         prisma.registration.upsert({
    //         where: {
    //             teacherId_studentId: {
    //             teacherId: teacher.id,
    //             studentId: student.id
    //             }
    //         },
    //         update: {},
    //         create: {
    //             teacherId: teacher.id,
    //             studentId: student.id
    //         }
    //         })
    //     )
    // );

    // if very large data (1000) use createMany + skipDuplicates
}