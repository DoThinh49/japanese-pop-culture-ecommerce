import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import prisma from "../config/prisma.js";
import { env } from "../config/env.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  TokenPayload,
} from "../utils/jwt.js";
import { Role, AuthProvider } from "@prisma/client";

export class AuthService {
  async register(data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
  }) {
    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw new Error("Email này đã được đăng ký trong hệ thống");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        fullName: data.fullName,
        phone: data.phone || null,
        role: Role.CUSTOMER,
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        otakuPoints: true,
        createdAt: true,
      },
    });

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    return { user, accessToken, refreshToken };
  }

  async login(data: { email: string; password: string }) {
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new Error("Email hoặc mật khẩu không chính xác");
    }

    if (!user.isActive) {
      throw new Error("Tài khoản của bạn đã bị khóa, vui lòng liên hệ hỗ trợ");
    }

    if (!user.passwordHash) {
      throw new Error("Tài khoản này được đăng nhập qua Google, vui lòng đăng nhập bằng Google");
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error("Email hoặc mật khẩu không chính xác");
    }

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl,
      otakuPoints: user.otakuPoints,
      createdAt: user.createdAt,
    };

    return { user: safeUser, accessToken, refreshToken };
  }

  async googleAuth(data: {
    credential?: string;
    email?: string;
    fullName?: string;
    avatarUrl?: string;
  }) {
    let email = data.email;
    let fullName = data.fullName;
    let avatarUrl = data.avatarUrl;

    // 1. If Google ID Token credential is provided, verify it
    if (data.credential) {
      try {
        const client = new OAuth2Client(env.GOOGLE.CLIENT_ID || undefined);
        const ticket = await client.verifyIdToken({
          idToken: data.credential,
          audience: env.GOOGLE.CLIENT_ID || undefined,
        });
        const payload = ticket.getPayload();
        if (payload && payload.email) {
          email = payload.email;
          fullName = payload.name || payload.email.split("@")[0];
          avatarUrl = payload.picture || avatarUrl;
        }
      } catch {
        // Fallback verification via Google tokeninfo
        try {
          const resp = await fetch(
            `https://oauth2.googleapis.com/tokeninfo?id_token=${data.credential}`
          );
          const tokenInfo = (await resp.json()) as any;
          if (tokenInfo.email) {
            email = tokenInfo.email;
            fullName = tokenInfo.name || tokenInfo.email.split("@")[0];
            avatarUrl = tokenInfo.picture || avatarUrl;
          }
        } catch {
          throw new Error("Mã xác thực Google không hợp lệ hoặc đã hết hạn");
        }
      }
    }

    if (!email) {
      throw new Error("Không thể xác định email từ tài khoản Google");
    }

    // 2. Find or create user
    let user = await prisma.user.findUnique({
      where: { email },
    });

    if (user) {
      if (!user.isActive) {
        throw new Error("Tài khoản của bạn đã bị khóa, vui lòng liên hệ hỗ trợ");
      }
      if (user.authProvider !== AuthProvider.GOOGLE && !user.avatarUrl && avatarUrl) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: { avatarUrl },
        });
      }
    } else {
      user = await prisma.user.create({
        data: {
          email,
          fullName: fullName || email.split("@")[0],
          avatarUrl: avatarUrl || null,
          role: Role.CUSTOMER,
          authProvider: AuthProvider.GOOGLE,
          passwordHash: null,
          otakuPoints: 50, // Welcome gift 50 points!
        },
      });
    }

    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const safeUser = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      role: user.role,
      avatarUrl: user.avatarUrl,
      otakuPoints: user.otakuPoints,
      createdAt: user.createdAt,
    };

    return { user: safeUser, accessToken, refreshToken };
  }

  async refreshToken(token: string) {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
      });

      if (!user || !user.isActive) {
        throw new Error("Người dùng không tồn tại hoặc đã bị khóa");
      }

      const tokenPayload: TokenPayload = {
        userId: user.id,
        email: user.email,
        role: user.role,
      };

      const newAccessToken = generateAccessToken(tokenPayload);
      const newRefreshToken = generateRefreshToken(tokenPayload);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch {
      throw new Error("Refresh token không hợp lệ hoặc đã hết hạn");
    }
  }

  async getProfile(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        otakuPoints: true,
        authProvider: true,
        createdAt: true,
        addresses: {
          orderBy: { isDefault: "desc" },
        },
      },
    });

    if (!user) {
      throw new Error("Không tìm thấy thông tin người dùng");
    }

    return user;
  }

  async updateProfile(
    userId: number,
    data: { fullName?: string; phone?: string | null; avatarUrl?: string | null }
  ) {
    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        avatarUrl: true,
        otakuPoints: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async changePassword(
    userId: number,
    data: { currentPassword: string; newPassword: string }
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.passwordHash) {
      throw new Error("Người dùng không hợp lệ");
    }

    const isPasswordValid = await bcrypt.compare(data.currentPassword, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error("Mật khẩu hiện tại không đúng");
    }

    const newPasswordHash = await bcrypt.hash(data.newPassword, 10);
    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    return { message: "Đổi mật khẩu thành công" };
  }

  async addAddress(
    userId: number,
    data: {
      recipientName: string;
      phone: string;
      province: string;
      district: string;
      ward: string;
      streetAddress: string;
      isDefault?: boolean;
    }
  ) {
    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    const count = await prisma.address.count({ where: { userId } });
    const isFirst = count === 0;

    return prisma.address.create({
      data: {
        userId,
        recipientName: data.recipientName,
        phone: data.phone,
        province: data.province,
        district: data.district,
        ward: data.ward,
        streetAddress: data.streetAddress,
        isDefault: data.isDefault ?? isFirst,
      },
    });
  }

  async updateAddress(
    userId: number,
    addressId: number,
    data: {
      recipientName?: string;
      phone?: string;
      province?: string;
      district?: string;
      ward?: string;
      streetAddress?: string;
      isDefault?: boolean;
    }
  ) {
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new Error("Không tìm thấy địa chỉ");
    }

    if (data.isDefault) {
      await prisma.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return prisma.address.update({
      where: { id: addressId },
      data,
    });
  }

  async deleteAddress(userId: number, addressId: number) {
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new Error("Không tìm thấy địa chỉ");
    }

    await prisma.address.delete({
      where: { id: addressId },
    });

    return { message: "Xóa địa chỉ thành công" };
  }

  async setDefaultAddress(userId: number, addressId: number) {
    const address = await prisma.address.findFirst({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new Error("Không tìm thấy địa chỉ");
    }

    await prisma.address.updateMany({
      where: { userId },
      data: { isDefault: false },
    });

    return prisma.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });
  }

  async forgotPassword(email: string) {
    const cleanEmail = email.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (!user) {
      throw new Error("Không tìm thấy tài khoản nào với địa chỉ email này");
    }
    if (!user.isActive) {
      throw new Error("Tài khoản này đã bị khóa");
    }

    const resetToken = jwt.sign(
      { userId: user.id, email: user.email, purpose: "reset-password" },
      env.JWT_ACCESS_SECRET,
      { expiresIn: "15m" }
    );

    const resetUrl = `${env.CLIENT_URL}/reset-password?token=${resetToken}`;
    return {
      message: "Đã tạo liên kết đặt lại mật khẩu (hiệu lực 15 phút)",
      resetUrl,
      resetToken,
    };
  }

  async resetPassword(token: string, newPassword: string) {
    if (!token) {
      throw new Error("Thiếu mã xác thực đặt lại mật khẩu");
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error("Mật khẩu mới phải có ít nhất 6 ký tự");
    }

    let decoded: { userId: number; email: string; purpose?: string };
    try {
      decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as {
        userId: number;
        email: string;
        purpose?: string;
      };
    } catch {
      throw new Error("Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn");
    }

    if (decoded.purpose !== "reset-password") {
      throw new Error("Mã xác thực không hợp lệ");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: decoded.userId },
      data: { passwordHash },
    });

    return { message: "Đặt lại mật khẩu thành công! Bạn có thể đăng nhập bằng mật khẩu mới." };
  }
}

export const authService = new AuthService();
export default authService;

