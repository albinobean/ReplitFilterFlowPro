import { storage } from "./storage";

export async function seedDatabase() {
  try {
    let user = await storage.getUserByUsername("test-user");
    
    if (!user) {
      console.log("Creating test user...");
      user = await storage.createUser({
        username: "test-user",
        password: "test-password",
      });
    }
    
    const accounts = await storage.getGmailAccounts(user.id);
    
    if (accounts.length === 0) {
      console.log("Seeding database with test account...");
      
      const testAccount = await storage.createGmailAccount({
        userId: user.id,
        email: "test@gmail.com",
        accessToken: null,
        refreshToken: null,
        expiresAt: null,
      });

      console.log("Created test account:", testAccount.email);

      const testRule = await storage.createRule({
        accountId: testAccount.id,
        name: "Newsletter Filter",
        combinator: "OR",
        position: 0,
        parentId: null,
        isActive: true,
      });

      await storage.createCondition({
        ruleId: testRule.id,
        type: "from",
        value: ["newsletter@company.com"],
        position: 0,
      });

      await storage.createCondition({
        ruleId: testRule.id,
        type: "subject",
        value: "Newsletter",
        position: 1,
      });

      await storage.createAction({
        ruleId: testRule.id,
        type: "label",
        value: "INBOX",
      });

      console.log("Created test rule:", testRule.name);
    }
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
