import { NextRequest, NextResponse } from 'next/server';
import { authenticateCustomer, authenticateBankAdmin } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, loginType } = body;

    if (!email || !password || !loginType) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    let result;

    if (loginType === 'customer') {
      result = await authenticateCustomer(email, password);
    } else if (loginType === 'bank') {
      result = await authenticateBankAdmin(email, password);
    } else {
      return NextResponse.json(
        { success: false, error: 'Invalid login type' },
        { status: 400 }
      );
    }

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      user: result.session?.user,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred during login' },
      { status: 500 }
    );
  }
}
