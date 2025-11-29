"use server"

import { db } from "@/lib/db"
import { getSession } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { writeFile, mkdir } from "fs/promises"
import { join } from "path"
import { existsSync } from "fs"

// Define schema with nullable fields allowing undefined or empty strings
const ProfileSchema = z.object({
  companyName: z.string().min(2, "公司名称至少2个字"),
  contactName: z.string().min(2, "联系人姓名至少2个字"),
  jobTitle: z.string().nullable().optional(),
  address: z.string().nullable().optional(),
  intro: z.string().nullable().optional(),
  bankName: z.string().nullable().optional(),
  bankAccount: z.string().nullable().optional(),
  licenseImg: z.string().nullable().optional(),
})

export async function updateProfile(prevState: any, formData: FormData) {
  const session = await getSession()
  if (!session) return { error: "Unauthorized" }

  console.log("Update Profile Action Started for user:", session.userId);

  try {
    // Handle File Upload
    let licenseImgPath = undefined;
    const file = formData.get("file-upload") as File;
    
    console.log("File upload detected:", file ? `Name: ${file.name}, Size: ${file.size}, Type: ${file.type}` : "No file");

    if (file && file.size > 0) {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);
        
        // Ensure uploads directory exists
        const uploadDir = join(process.cwd(), "public", "uploads");
        if (!existsSync(uploadDir)) {
            await mkdir(uploadDir, { recursive: true });
        }

        // Sanitize filename
        const cleanName = file.name.replace(/[^a-zA-Z0-9.]/g, "_");
        const filename = `${session.userId}-${Date.now()}-${cleanName}`;
        const path = join(uploadDir, filename);
        
        try {
            await writeFile(path, buffer);
            licenseImgPath = `/uploads/${filename}`;
            console.log("File written successfully to:", path);
            console.log("Public URL:", licenseImgPath);
        } catch (e) {
            console.error("File upload error (writeFile):", e);
            // Fail silently or handle error
        }
    } else {
        console.log("No new file to upload (or file size is 0).");
    }

    // Helper to handle empty strings as null
    const getValue = (key: string) => {
        const value = formData.get(key);
        return value && value.toString().trim() !== "" ? value.toString() : null;
    }

    const rawData = {
      companyName: formData.get("companyName"),
      contactName: formData.get("contactName"),
      jobTitle: getValue("jobTitle"),
      address: getValue("address"),
      intro: getValue("intro"),
      bankName: getValue("bankName"),
      bankAccount: getValue("bankAccount"),
      // Only include licenseImg if we actually have a new path
      ...(licenseImgPath ? { licenseImg: licenseImgPath } : {})
    }

    console.log("Data to update:", rawData);

    const validated = ProfileSchema.parse(rawData)

    const updatedUser = await db.user.update({
      where: { id: session.userId },
      data: validated,
    })

    console.log("User updated in DB. New licenseImg:", updatedUser.licenseImg);

    revalidatePath("/dashboard/settings")
    // Return the new image URL if it was updated, or success message
    return { success: "保存成功", newLicenseImg: licenseImgPath || updatedUser.licenseImg }
  } catch (error) {
    console.error("Profile Update Error:", error)
    if (error instanceof z.ZodError) {
        return { error: error.errors[0].message }
    }
    return { error: "保存失败，请检查输入" }
  }
}
