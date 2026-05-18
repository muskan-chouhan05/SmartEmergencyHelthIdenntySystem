/**
 * AuthContext.jsx
 * FINAL STABLE VERSION
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";

import {
  authAPI,
  profileAPI,
  medicalAPI,
  emergencyAPI,
  TokenStore,
} from "../services/api";

import {
  DUMMY_USER,
  DUMMY_MEDICAL,
  NOTIFICATIONS,
  ROLE_ACCOUNTS,
} from "../data/dummyData";

const AuthContext = createContext();

const USE_BACKEND = true;

export const AuthProvider = ({ children }) => {
  // =====================================================
  // STATE
  // =====================================================
  const [user, setUser] = useState(null);

  const [medicalData, setMedicalData] =
    useState(DUMMY_MEDICAL);

  const [notifications, setNotifications] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  // =====================================================
  // THEME
  // =====================================================
  const [darkMode, setDarkMode] =
    useState(() => {
      return (
        localStorage.getItem("theme") ===
        "dark"
      );
    });

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );

    localStorage.setItem(
      "theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // =====================================================
  // FETCH MEDICAL DATA
  // =====================================================
  const fetchMedicalData =
    useCallback(async () => {
      try {
        const res =
          await medicalAPI.get();

        console.log(
          "Medical API Response:",
          res
        );

        // FIXED
        if (res?.data) {
          setMedicalData(res.data);
        } else {
          setMedicalData(
            DUMMY_MEDICAL
          );
        }
      } catch (error) {
        console.error(
          "Medical Fetch Error:",
          error
        );

        setMedicalData(
          DUMMY_MEDICAL
        );
      }
    }, []);

  // =====================================================
  // FETCH NOTIFICATIONS
  // =====================================================
  const fetchNotifications =
    useCallback(async () => {
      try {
        const res =
          await emergencyAPI.getNotifs();

        console.log(
          "Notifications:",
          res
        );

        if (
          res?.data?.notifications
        ) {
          setNotifications(
            res.data.notifications
          );
        } else {
          setNotifications([]);
        }
      } catch (error) {
        console.error(
          "Notification Error:",
          error
        );

        setNotifications(
          NOTIFICATIONS.slice(0, 5)
        );
      }
    }, []);

  // =====================================================
  // RESTORE SESSION
  // =====================================================
  useEffect(() => {
    const restoreSession =
      async () => {
        try {
          if (!USE_BACKEND) {
            setLoading(false);
            return;
          }

          const token =
            TokenStore.get();

          if (!token) {
            setLoading(false);
            return;
          }

          const res =
            await authAPI.me();

          console.log(
            "ME API:",
            res
          );

          // FIXED
          if (res?.data) {
            setUser(res.data);

            await Promise.all([
              fetchMedicalData(),
              fetchNotifications(),
            ]);
          } else {
            TokenStore.remove();
            setUser(null);
          }
        } catch (error) {
          console.error(
            "Restore Session Error:",
            error
          );

          TokenStore.remove();
          setUser(null);
        } finally {
          setLoading(false);
        }
      };

    restoreSession();
  }, [
    fetchMedicalData,
    fetchNotifications,
  ]);

  // =====================================================
  // LOGIN
  // =====================================================
  const login = async (
    email,
    password
  ) => {
    try {
      // =====================================================
      // DUMMY MODE
      // =====================================================
      if (!USE_BACKEND) {
        const account =
          ROLE_ACCOUNTS.find(
            (acc) =>
              acc.email === email &&
              acc.password === password
          );

        if (!account) {
          return {
            success: false,
            error:
              "Invalid email or password",
          };
        }

        const loggedUser = {
          ...DUMMY_USER,
          ...account,
        };

        setUser(loggedUser);

        setMedicalData(
          DUMMY_MEDICAL
        );

        setNotifications(
          NOTIFICATIONS.filter(
            (n) =>
              n.role?.includes(
                account.role
              )
          )
        );

        return {
          success: true,
          user: loggedUser,
        };
      }

      // =====================================================
      // BACKEND LOGIN
      // =====================================================
      const res =
        await authAPI.login({
          email,
          password,
        });

      console.log(
        "Login Response:",
        res
      );

      const token =
        res?.data?.token;

      const loggedUser =
        res?.data?.user;

      if (!token || !loggedUser) {
        return {
          success: false,
          error:
            "Invalid server response",
        };
      }

      TokenStore.set(token);

      setUser(loggedUser);

      // Fetch fresh data
      await Promise.all([
        fetchMedicalData(),
        fetchNotifications(),
      ]);

      return {
        success: true,
        user: loggedUser,
      };
    } catch (error) {
      console.error(
        "Login Error:",
        error
      );

      return {
        success: false,
        error:
          error.message ||
          "Login failed",
      };
    }
  };

  // =====================================================
  // REGISTER
  // =====================================================
  const register = async (
    formData
  ) => {
    try {
      if (!USE_BACKEND) {
        const newUser = {
          ...DUMMY_USER,
          ...formData,
          role: "patient",
        };

        setUser(newUser);

        return {
          success: true,
          verified: true,
        };
      }

      const payload = {
        name: formData.name,
        email: formData.email,
        password:
          formData.password,
        role: "patient",

        phone:
          formData.phone || "",

        dob:
          formData.dob || "",

        gender:
          formData.gender || "",

        address:
          formData.address || "",
      };

      const res =
        await authAPI.register(
          payload
        );

      console.log(
        "Register Response:",
        res
      );

      if (
        res?.data
          ?.requires_verification
      ) {
        return {
          success: true,
          verified: false,
          email: payload.email,
          message:
            res?.data?.message ||
            "Verification email sent",
        };
      }

      if (res?.data?.token) {
        TokenStore.set(
          res.data.token
        );

        setUser(
          res.data.user
        );
      }

      return {
        success: true,
        verified: true,
      };
    } catch (error) {
      console.error(
        "Register Error:",
        error
      );

      return {
        success: false,
        error:
          error.message ||
          "Registration failed",
      };
    }
  };

  // =====================================================
  // LOGOUT
  // =====================================================
  const logout = useCallback(() => {
    TokenStore.remove();

    setUser(null);

    setMedicalData(
      DUMMY_MEDICAL
    );

    setNotifications([]);
  }, []);

  // =====================================================
  // UPDATE USER
  // =====================================================
  const updateUser =
    async (data) => {
      try {
        if (!USE_BACKEND) {
          setUser((prev) => ({
            ...prev,
            ...data,
          }));

          return {
            success: true,
          };
        }

        const res =
          await profileAPI.update(
            data
          );

        console.log(
          "Update User:",
          res
        );

        // FIXED
        if (res?.data) {
          setUser(res.data);
        }

        return {
          success: true,
        };
      } catch (error) {
        console.error(
          "Update User Error:",
          error
        );

        return {
          success: false,
          error:
            error.message ||
            "Profile update failed",
        };
      }
    };

  // =====================================================
  // UPDATE MEDICAL
  // =====================================================
  const updateMedical =
    async (data) => {
      try {
        if (!USE_BACKEND) {
          setMedicalData(
            (prev) => ({
              ...prev,
              ...data,
            })
          );

          return {
            success: true,
          };
        }

        const res =
          await medicalAPI.update(
            data
          );

        console.log(
          "Medical Update:",
          res
        );

        // IMPORTANT FIX
        if (res?.data) {
          setMedicalData(
            res.data
          );
        }

        return {
          success: true,
          data: res?.data,
        };
      } catch (error) {
        console.error(
          "Medical Update Error:",
          error
        );

        return {
          success: false,
          error:
            error.message ||
            "Medical update failed",
        };
      }
    };

  // =====================================================
  // MARK READ
  // =====================================================
  const markRead = async (
    id
  ) => {
    try {
      setNotifications(
        (prev) =>
          prev.map((n) =>
            n.id === id
              ? {
                  ...n,
                  read: true,
                }
              : n
          )
      );

      if (USE_BACKEND) {
        await emergencyAPI.markRead(
          id
        );
      }
    } catch (error) {
      console.error(
        "Mark Read Error:",
        error
      );
    }
  };

  // =====================================================
  // MARK ALL READ
  // =====================================================
  const markAllRead =
    async () => {
      try {
        setNotifications(
          (prev) =>
            prev.map((n) => ({
              ...n,
              read: true,
            }))
        );

        if (USE_BACKEND) {
          await emergencyAPI.markAllRead();
        }
      } catch (error) {
        console.error(
          "Mark All Read Error:",
          error
        );
      }
    };

  // =====================================================
  // THEME TOGGLE
  // =====================================================
  const toggleDarkMode =
    useCallback(() => {
      setDarkMode(
        (prev) => !prev
      );
    }, []);

  // =====================================================
  // CONTEXT VALUE
  // =====================================================
  const value = useMemo(
    () => ({
      user,
      medicalData,
      notifications,
      darkMode,
      loading,

      login,
      register,
      logout,

      updateUser,
      updateMedical,

      markRead,
      markAllRead,

      toggleDarkMode,
    }),
    [
      user,
      medicalData,
      notifications,
      darkMode,
      loading,
      logout,
      toggleDarkMode,
    ]
  );

  // =====================================================
  // LOADING SCREEN
  // =====================================================
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent:
            "center",
          alignItems: "center",
          minHeight: "100vh",
          fontSize: "18px",
          fontWeight: "600",
        }}
      >
        Loading SEHIS...
      </div>
    );
  }

  // =====================================================
  // PROVIDER
  // =====================================================
  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  );
};

// =====================================================
// HOOK
// =====================================================
export const useAuth = () => {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};