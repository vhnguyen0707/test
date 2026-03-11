import { prisma } from "../prismaClient.js";
import { HttpException } from "../utils/httpException.js";
const EMAIL_REGEX = /@([^\s]+)/g;

export const registerStudentsService = async (
    teacherEmail: string, 
    studentEmails: Array<string>
) => {
    return prisma.$transaction(async (tx) => {
        const teacher = await tx.teacher.findUnique({
            where: { email: teacherEmail }
        });

        if (!teacher) {
            throw new HttpException(404, "Teacher not found!");
        }

        const students = await tx.student.findMany({
            where: { email: { in: studentEmails }},
            select: {
                id: true,
                email: true,
                suspended: true,
            },
        });

        if (students.length !== studentEmails.length) {
            throw new HttpException(404, "Some students not found");
        }

        const activeStudents = students.filter(s => !s.suspended);

        await tx.registration.createMany({
            data: activeStudents.map(s => ({
                teacherId: teacher.id,
                studentId: s.id,
            })),
            skipDuplicates: true
        });
    })
    
}

export const getCommonStudentsService = async (
    teacherEmails: Array<string>
): Promise<Array<string>> => {
    if (!teacherEmails?.length) return [];

    const students = await prisma.student.findMany({
        where: {
            AND: teacherEmails.map(email => ({
                teachers: {
                    some: {
                        teacher: { email }
                    }
                }
            }))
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

    if (student.suspended) {
        return;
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
    let mentionedStudents: Array<{ email: string }> = [];
    if (matches?.length) {
        const mentions = matches.map(m => m.slice(1)); 

        mentionedStudents = await prisma.student.findMany({
            where: {
                email: { in: mentions },
                suspended: false
            },
            select: { email: true }
        });

        console.log('men', mentionedStudents);
    }
    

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
        ...mentionedStudents.map((s: {email: string}) => s.email),
        ...registeredStudents.map((s: {email: string}) => s.email)
    ])

    return Array.from(recipients);
}