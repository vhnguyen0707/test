import { prisma } from "../prismaClient";
import { HttpException } from "../utils/httpException";
const BATCH_SIZE = 10;
const EMAIL_REGEX = /@([^\s]+)/g;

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

export const getCommonStudentsService = async (
    teacherEmails: Array<string>
): Promise<Array<string>> => {
    // get teacher IDs
    const students = await prisma.student.findMany({
        where: {
            teachers: {
                every: {
                    teacher: {
                        email: { in: teacherEmails }
                    }
                }
            }
        },
        select: { email: true}
    });

    return students.map(s => s.email);
}

export const suspendStudentService = async (email: string) => {
    // validate student 
    const student = await prisma.student.findUnique({ where: { email } });
    
    if (!student) {
        throw new HttpException(404, "Student Not Found");
    }

    await prisma.student.update({
        where: { email },
        data: { suspended: true },
    });
}

export const retrieveForNotificationsService = async(teacherEmail: string, notification: string): Promise<Array<string>> => {
    // check if teacher exists 
    const teacher = await prisma.teacher.findUnique({where:  { email: teacherEmail }});

    if (!teacher) {
        throw new HttpException(404, "Teacher Not Found");
    }
    const matches = notification.match(EMAIL_REGEX);

    if (!matches) {
        return [];
    }
    const mentions = matches.map(m => m.slice(1)); // remove @

    // non-suspended mentioned students
    const mentionedStudents = await prisma.student.findMany({
        where: {
            email: { in: mentions },
            suspended: false
        },
        select: { email: true }
    });

    const registeredStudents = await prisma.student.findMany({
        where: {
            suspended: false,
            teachers: {
                some: { 
                    teacher: {
                        email: teacherEmail
                    }
                }
            }
        },
        select: { email: true }
    });

    const recipients = new Set([
        ...mentionedStudents.map(s => s.email),
        ...registeredStudents.map(s => s.email)
    ])

    return Array.from(recipients);
}