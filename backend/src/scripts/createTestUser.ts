import { db } from '../database';
import bcrypt from 'bcryptjs';

async function createTestUser() {
  try {
    // 테이블이 생성될 때까지 잠시 대기
    await new Promise(resolve => setTimeout(resolve, 1000));

    const username = 'testuser';
    const email = 'test@test.com';
    const password = 'test1234';
    const nickname = '테스트유저';

    // 기존 사용자 확인
    const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      console.log('테스트 계정이 이미 존재합니다:');
      console.log('이메일:', email);
      console.log('비밀번호:', password);
      return;
    }

    // 비밀번호 해시화
    const password_hash = await bcrypt.hash(password, 10);

    // 사용자 생성
    await db.run(
      'INSERT INTO users (username, email, password_hash, nickname) VALUES (?, ?, ?, ?)',
      [username, email, password_hash, nickname]
    );

    console.log('테스트 계정이 생성되었습니다:');
    console.log('이메일:', email);
    console.log('비밀번호:', password);
  } catch (error) {
    console.error('오류:', error);
  } finally {
    await db.close();
    process.exit(0);
  }
}

createTestUser();

