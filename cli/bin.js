#!/usr/bin/env node

import chalk from 'chalk';
import boxen from 'boxen';

// Helper function to wrap long lines (e.g. bullets) nicely
function wrapText(text, width = 76, indent = 4) {
  const words = text.split(/\s+/);
  const lines = [];
  let currentLine = ' '.repeat(indent);

  for (const word of words) {
    if ((currentLine + ' ' + word).length > width) {
      lines.push(currentLine);
      currentLine = ' '.repeat(indent) + word;
    } else {
      currentLine = currentLine.trim() === '' ? ' '.repeat(indent) + word : currentLine + ' ' + word;
    }
  }
  if (currentLine.trim() !== '') {
    lines.push(currentLine);
  }
  return lines.join('\n');
}

const username = process.argv[2];
if (!username) {
  console.log(chalk.red('\nError: Please provide a username.'));
  console.log(chalk.yellow('Usage: npx resumify <username>\n'));
  process.exit(1);
}

const baseUrl = process.env.RESUMIFY_API_URL || 'http://localhost:5000';
const url = `${baseUrl}/api/resume/${username}`;

const orange = chalk.hex('#f5a623');
const white = chalk.white;
const gray = chalk.gray;

async function run() {
  try {
    const response = await fetch(url);
    
    if (response.status === 404) {
      console.log(chalk.red('\nUser not found\n'));
      process.exit(0);
    }
    
    if (!response.ok) {
      console.log(chalk.red(`\nError: Failed to fetch resume (Status: ${response.status})\n`));
      process.exit(1);
    }

    const data = await response.json();

    // 1. RENDER HEADER BOX
    const headerLines = [];
    if (data.name) {
      headerLines.push(orange.bold(data.name.toUpperCase()));
    }
    if (data.title) {
      headerLines.push(white(data.title));
    }

    const contactParts = [];
    if (data.contact) {
      if (data.contact.email) contactParts.push(`📧 ${data.contact.email}`);
      if (data.contact.phone) contactParts.push(`📞 ${data.contact.phone}`);
      if (data.contact.github) contactParts.push(`🐙 github.com/${data.contact.github}`);
      if (data.contact.linkedin) contactParts.push(`🔗 linkedin.com/in/${data.contact.linkedin}`);
    }
    if (contactParts.length > 0) {
      headerLines.push(gray(contactParts.join('  |  ')));
    }

    const headerContent = headerLines.join('\n');
    console.log('\n' + boxen(headerContent, {
      padding: 1,
      margin: { left: 2, right: 2 },
      borderStyle: 'double',
      borderColor: '#f5a623',
      title: 'RESUMIFY.IO',
      titleAlignment: 'center'
    }));

    // 2. RENDER SKILLS
    if (data.skills && data.skills.length > 0) {
      console.log(`\n  ${orange.bold('██ SKILLS')}`);
      console.log(`  ${gray('━'.repeat(70))}`);
      // Display skills as inline chips/tags
      console.log(`  ${data.skills.map(skill => orange(`[ ${skill} ]`)).join('  ')}`);
    }

    // 3. RENDER EXPERIENCE
    if (data.experience && data.experience.length > 0) {
      console.log(`\n  ${orange.bold('██ EXPERIENCE')}`);
      console.log(`  ${gray('━'.repeat(70))}`);
      data.experience.forEach(exp => {
        const roleCompany = `${white.bold(exp.role || 'Role')} ${gray('at')} ${orange.bold(exp.company || 'Company')}`;
        const dates = gray(exp.dates || '');
        console.log(`  • ${roleCompany} ${' '.repeat(Math.max(1, 60 - (exp.role + exp.company + exp.dates).length))}${dates}`);
        
        if (exp.bullets && exp.bullets.length > 0) {
          exp.bullets.forEach(bullet => {
            console.log(wrapText(`▪ ${bullet}`, 76, 6));
          });
        }
        console.log('');
      });
    }

    // 4. RENDER EDUCATION
    if (data.education && data.education.length > 0) {
      console.log(`  ${orange.bold('██ EDUCATION')}`);
      console.log(`  ${gray('━'.repeat(70))}`);
      data.education.forEach(edu => {
        const degreeInst = `${white.bold(edu.degree || 'Degree')} - ${orange(edu.institution || 'Institution')}`;
        const dates = gray(edu.dates || '');
        const score = edu.percentage ? gray(`(${edu.percentage})`) : '';
        console.log(`  • ${degreeInst} ${score}`);
        console.log(`    ${dates}\n`);
      });
    }

    // 5. RENDER CERTIFICATIONS
    if (data.certifications && data.certifications.length > 0) {
      console.log(`  ${orange.bold('██ CERTIFICATIONS')}`);
      console.log(`  ${gray('━'.repeat(70))}`);
      data.certifications.forEach(cert => {
        console.log(`  ▪ ${white(cert)}`);
      });
      console.log('');
    }

    // 6. RENDER ACHIEVEMENTS
    if (data.achievements && data.achievements.length > 0) {
      console.log(`  ${orange.bold('██ ACHIEVEMENTS')}`);
      console.log(`  ${gray('━'.repeat(70))}`);
      data.achievements.forEach(ach => {
        console.log(`  ▪ ${white(ach)}`);
      });
      console.log('');
    }

  } catch (err) {
    console.log(chalk.red('\nError: Unable to reach the server. Make sure the API is running.'));
    console.log(gray(err.message) + '\n');
  }
}

run();
