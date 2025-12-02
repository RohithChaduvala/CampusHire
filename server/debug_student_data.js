const { Student, College } = require('./src/models');

const debugStudents = async () => {
    try {
        const students = await Student.findAll({
            include: [{ model: College, attributes: ['college_name'] }]
        });

        console.log(`Found ${students.length} students.`);

        students.forEach(s => {
            console.log('------------------------------------------------');
            console.log(`Student ID: ${s.student_id}`);
            console.log(`Name: ${s.name}`);
            console.log(`College ID: ${s.college_id}`);
            console.log(`College Name: ${s.College ? s.College.college_name : 'N/A'}`);
            console.log(`Academic Details Type: ${typeof s.academic_details}`);
            console.log(`Academic Details:`, s.academic_details);

            let academic = s.academic_details;
            if (typeof academic === 'string') {
                try { academic = JSON.parse(academic); } catch (e) { console.log('Parse Error'); }
            }

            console.log(`Parsed Academic:`, academic);
            console.log(`CGPA in DB: ${academic?.cgpa}`);
            console.log(`Current CGPA in DB: ${academic?.current_cgpa}`);
        });

    } catch (error) {
        console.error('Error:', error);
    }
};

debugStudents();
